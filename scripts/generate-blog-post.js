const fs = require("fs");
const path = require("path");

const GEMINI_MODELS = [
  process.env.GEMINI_MODEL,
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
].filter(Boolean);
const DATA_FILE_PATH = path.join(
  process.cwd(),
  "public",
  "data",
  "local-info.json"
);
const POSTS_DIR = path.join(process.cwd(), "src", "content", "posts");

function getTodayDateString() {
  const now = new Date();
  const koreaTime = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return koreaTime.toISOString().slice(0, 10);
}

function getLatestLocalInfoItem() {
  const rawContent = fs.readFileSync(DATA_FILE_PATH, "utf-8");
  const parsed = JSON.parse(rawContent);
  const items = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed.items)
      ? parsed.items
      : [];

  if (items.length === 0) {
    throw new Error("local-info.json에 항목이 없습니다.");
  }

  return items[items.length - 1];
}

function isAlreadyWritten(serviceName) {
  if (!fs.existsSync(POSTS_DIR)) {
    return false;
  }

  const target = serviceName.trim();
  if (!target) {
    return false;
  }

  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((fileName) => fileName.endsWith(".md"));

  for (const fileName of files) {
    const content = fs.readFileSync(path.join(POSTS_DIR, fileName), "utf-8");
    if (content.includes(target)) {
      return true;
    }
  }

  return false;
}

function stripOuterCodeFence(text) {
  return text
    .replace(/^```(?:markdown|md)?\s*\r?\n/i, "")
    .replace(/\r?\n```\s*$/i, "")
    .trim();
}

function sanitizeBaseFilename(rawName, today) {
  const withoutExt = rawName.replace(/\.md$/i, "").trim().toLowerCase();
  const cleaned = withoutExt
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (!cleaned) {
    return `${today}-local-info`;
  }

  if (/^\d{4}-\d{2}-\d{2}-/.test(cleaned)) {
    return cleaned;
  }

  const keywordOnly = cleaned.replace(/^\d{4}-\d{2}-\d{2}/, "").replace(/^-+/, "");
  return `${today}-${keywordOnly || "local-info"}`;
}

function getUniqueFilePath(baseName) {
  let candidate = `${baseName}.md`;
  let counter = 2;

  while (fs.existsSync(path.join(POSTS_DIR, candidate))) {
    candidate = `${baseName}-${counter}.md`;
    counter += 1;
  }

  return path.join(POSTS_DIR, candidate);
}

function parseGeminiBlogOutput(rawText, today) {
  const cleaned = stripOuterCodeFence(rawText);
  const lines = cleaned.split(/\r?\n/);

  let rawFilename = "";
  const contentLines = [];

  for (const line of lines) {
    const match = line.match(/^\s*FILENAME:\s*(.+?)\s*$/i);
    if (match) {
      rawFilename = match[1];
    } else {
      contentLines.push(line);
    }
  }

  let markdownContent = contentLines.join("\n").trim();

  // frontmatter 앞쪽에 불필요한 텍스트가 붙은 경우 첫 --- 위치부터 추출
  const frontmatterStart = markdownContent.indexOf("---");
  if (frontmatterStart > 0) {
    markdownContent = markdownContent.slice(frontmatterStart).trim();
  }

  if (!markdownContent.startsWith("---")) {
    throw new Error("Gemini 응답에 올바른 frontmatter 형식이 없습니다.");
  }

  const baseFilename = sanitizeBaseFilename(rawFilename, today);

  return {
    baseFilename,
    markdownContent: `${markdownContent}\n`,
  };
}

async function generateBlogPostWithGemini(geminiApiKey, latestItem, today) {
  const prompt = `아래 공공서비스 정보를 바탕으로 블로그 글을 작성해줘.

정보: ${JSON.stringify(latestItem, null, 2)}

아래 형식으로 출력해줘. 반드시 이 형식만 출력하고 다른 텍스트는 없이:
---
title: (친근하고 흥미로운 제목)
date: ${today}
summary: (한 줄 요약)
category: 정보
tags: [태그1, 태그2, 태그3]
---

(본문: 800자 이상, 친근한 블로그 톤, 추천 이유 3가지 포함, 신청 방법 안내)

마지막 줄에 FILENAME: YYYY-MM-DD-keyword 형식으로 파일명도 출력해줘. 키워드는 영문으로.`;

  const encodedKey = encodeURIComponent(geminiApiKey.trim());
  let lastError = null;

  for (const model of GEMINI_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodedKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
    });

    if (response.status === 404 || response.status === 503 || response.status === 429) {
      lastError = new Error(
        `Gemini 모델(${model}) 호출 실패 (HTTP ${response.status})`
      );
      continue;
    }

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new Error(
        `Gemini API 요청 실패 (HTTP ${response.status}): ${errorText}`
      );
    }

    const json = await response.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error("Gemini API 응답에 텍스트가 없습니다.");
    }

    return parseGeminiBlogOutput(text, today);
  }

  throw lastError || new Error("사용 가능한 Gemini 모델을 찾지 못했습니다.");
}

async function main() {
  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey) {
    throw new Error("환경변수 GEMINI_API_KEY가 설정되어 있지 않습니다.");
  }

  // [1단계] 최신 데이터 확인 및 중복 체크
  const latestItem = getLatestLocalInfoItem();
  const serviceName =
    typeof latestItem.name === "string" ? latestItem.name.trim() : "";

  if (!serviceName) {
    throw new Error("최신 항목에 name 필드가 없습니다.");
  }

  if (isAlreadyWritten(serviceName)) {
    console.log("이미 작성된 글입니다");
    return;
  }

  // [2단계] Gemini AI로 블로그 글 생성
  const today = getTodayDateString();
  const { baseFilename, markdownContent } = await generateBlogPostWithGemini(
    geminiApiKey,
    latestItem,
    today
  );

  // [3단계] src/content/posts/ 폴더에 파일 저장
  if (!fs.existsSync(POSTS_DIR)) {
    fs.mkdirSync(POSTS_DIR, { recursive: true });
  }

  const outputPath = getUniqueFilePath(baseFilename);
  fs.writeFileSync(outputPath, markdownContent, "utf-8");

  console.log(`블로그 글 생성 완료: ${path.basename(outputPath)}`);
}

main().catch((error) => {
  console.error("블로그 글 생성 중 오류가 발생했습니다:", error.message);
  process.exit(1);
});
