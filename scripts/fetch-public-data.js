const fs = require("fs");
const path = require("path");

const PUBLIC_DATA_ENDPOINT = "https://api.odcloud.kr/api/gov24/v3/serviceList";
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

function getTodayDateString() {
  const now = new Date();
  const koreaTime = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return koreaTime.toISOString().slice(0, 10);
}

function formatServiceKey(rawKey) {
  const trimmed = rawKey.trim();
  return trimmed.includes("%") ? trimmed : encodeURIComponent(trimmed);
}

function matchesKeyword(item, keyword) {
  const fields = [
    item["서비스명"],
    item["서비스목적요약"],
    item["지원대상"],
    item["소관기관명"],
  ];
  return fields.some((value) => typeof value === "string" && value.includes(keyword));
}

function filterPublicData(items) {
  const seongnamItems = items.filter((item) => matchesKeyword(item, "성남"));
  if (seongnamItems.length > 0) {
    return seongnamItems;
  }

  const gyeonggiItems = items.filter((item) => matchesKeyword(item, "경기"));
  if (gyeonggiItems.length > 0) {
    return gyeonggiItems;
  }

  return items;
}

function parseJsonFromGeminiText(text) {
  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("Gemini 응답에서 유효한 JSON 객체를 찾을 수 없습니다.");
  }
}

async function fetchPublicServices(apiKey) {
  const serviceKey = formatServiceKey(apiKey);
  const url = `${PUBLIC_DATA_ENDPOINT}?page=1&perPage=20&returnType=JSON&serviceKey=${serviceKey}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `공공데이터포털 API 요청 실패 (HTTP ${response.status})`
    );
  }

  const json = await response.json();
  if (!Array.isArray(json.data)) {
    throw new Error("공공데이터포털 API 응답 형식이 올바르지 않습니다.");
  }

  return json.data;
}

async function transformWithGemini(geminiApiKey, rawItem, today) {
  const prompt = [
    "아래 공공데이터 1건을 분석해서 JSON 객체로 변환해줘. 형식:",
    "{id: 숫자, name: 서비스명, category: '행사' 또는 '혜택', startDate: 'YYYY-MM-DD', endDate: 'YYYY-MM-DD', location: 장소 또는 기관명, target: 지원대상, summary: 한줄요약, link: 상세URL}",
    "category는 내용을 보고 행사/축제면 '행사', 지원금/서비스면 '혜택'으로 판단해.",
    `startDate가 없으면 오늘 날짜(${today}), endDate가 없으면 '상시'로 넣어.`,
    "반드시 JSON 객체만 출력해. 다른 텍스트 없이.",
    "",
    JSON.stringify(rawItem, null, 2),
  ].join("\n");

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

    const parsed = parseJsonFromGeminiText(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Gemini 응답이 JSON 객체 형식이 아닙니다.");
    }

    return parsed;
  }

  throw lastError || new Error("사용 가능한 Gemini 모델을 찾지 못했습니다.");
}

async function main() {
  const publicDataApiKey = process.env.PUBLIC_DATA_API_KEY;
  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (!publicDataApiKey) {
    throw new Error("환경변수 PUBLIC_DATA_API_KEY가 설정되어 있지 않습니다.");
  }
  if (!geminiApiKey) {
    throw new Error("환경변수 GEMINI_API_KEY가 설정되어 있지 않습니다.");
  }

  // [1단계] 공공데이터포털 API에서 데이터 가져오기 및 필터링
  const fetchedItems = await fetchPublicServices(publicDataApiKey);
  const filteredItems = filterPublicData(fetchedItems);

  // [2단계] 기존 public/data/local-info.json과 비교 (name 기준)
  const existingContent = fs.readFileSync(DATA_FILE_PATH, "utf-8");
  const existingData = JSON.parse(existingContent);
  const isArrayFormat = Array.isArray(existingData);
  const existingItems = isArrayFormat
    ? existingData
    : Array.isArray(existingData.items)
      ? existingData.items
      : [];

  const existingNames = new Set(
    existingItems
      .map((item) => (typeof item.name === "string" ? item.name.trim() : ""))
      .filter(Boolean)
  );

  const newItems = filteredItems.filter((item) => {
    const serviceName =
      typeof item["서비스명"] === "string" ? item["서비스명"].trim() : "";
    return serviceName && !existingNames.has(serviceName);
  });

  if (newItems.length === 0) {
    console.log("새로운 데이터가 없습니다");
    return;
  }

  // [3단계] Gemini AI로 새 항목 1개만 가공
  const today = getTodayDateString();
  const targetRawItem = newItems[0];
  const processedItem = await transformWithGemini(
    geminiApiKey,
    targetRawItem,
    today
  );

  const existingIds = new Set(existingItems.map((item) => String(item.id)));
  const numericId =
    typeof processedItem.id === "number" && !existingIds.has(String(processedItem.id))
      ? processedItem.id
      : existingItems.length + 1;

  const finalItem = {
    id: existingIds.has(String(numericId)) ? Date.now() : numericId,
    name:
      typeof processedItem.name === "string" && processedItem.name.trim()
        ? processedItem.name.trim()
        : String(targetRawItem["서비스명"]).trim(),
    category: processedItem.category === "행사" ? "행사" : "혜택",
    startDate:
      typeof processedItem.startDate === "string" &&
      processedItem.startDate.trim()
        ? processedItem.startDate.trim()
        : today,
    endDate:
      typeof processedItem.endDate === "string" && processedItem.endDate.trim()
        ? processedItem.endDate.trim()
        : "상시",
    location:
      typeof processedItem.location === "string" && processedItem.location.trim()
        ? processedItem.location.trim()
        : String(targetRawItem["소관기관명"] || "공공데이터포털"),
    target:
      typeof processedItem.target === "string" && processedItem.target.trim()
        ? processedItem.target.trim()
        : String(targetRawItem["지원대상"] || "누구나"),
    summary:
      typeof processedItem.summary === "string" && processedItem.summary.trim()
        ? processedItem.summary.trim()
        : String(targetRawItem["서비스목적요약"] || ""),
    link:
      typeof processedItem.link === "string" && processedItem.link.trim()
        ? processedItem.link.trim()
        : String(targetRawItem["상세조회URL"] || "#"),
  };

  // [4단계] 기존 데이터에 추가해서 저장
  const updatedItems = [...existingItems, finalItem];
  const updatedData = isArrayFormat
    ? updatedItems
    : {
        ...existingData,
        lastUpdated: today,
        items: updatedItems,
      };

  fs.writeFileSync(
    DATA_FILE_PATH,
    JSON.stringify(updatedData, null, 2) + "\n",
    "utf-8"
  );

  console.log(`새 항목 1건 추가 완료: ${finalItem.name}`);
}

main().catch((error) => {
  console.error("오류가 발생하여 기존 local-info.json을 유지합니다:", error.message);
  process.exit(1);
});
