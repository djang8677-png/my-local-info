import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  formatPeriod,
  getLocalInfo,
  getLocalInfoById,
} from "@/lib/local-info";

type PageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  const data = getLocalInfo();
  return data.items.map((item) => ({
    id: item.id,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const item = getLocalInfoById(id);

  if (!item) {
    return {
      title: "정보를 찾을 수 없습니다 | 성남시 생활 정보",
    };
  }

  return {
    title: `${item.name} | 성남시 생활 정보`,
    description: item.summary,
  };
}

export default async function InfoDetailPage({ params }: PageProps) {
  const { id } = await params;
  const data = getLocalInfo();
  const item = getLocalInfoById(id);

  if (!item) {
    notFound();
  }

  const isEvent = item.category === "행사";
  const detailText = item.description ?? item.summary;

  return (
    <div className="flex min-h-screen flex-col">
      {/* 상단 헤더 (메인 페이지와 동일한 하늘색 톤) */}
      <header className="border-b border-sky-300 bg-gradient-to-r from-sky-200 via-sky-100 to-sky-200">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-5 sm:px-6">
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-stone-900 transition hover:text-sky-800 sm:text-xl"
          >
            성남시 생활 정보
          </Link>

          <Link
            href="/"
            className="inline-flex items-center rounded-full bg-white px-4 py-2 text-sm font-medium text-stone-800 shadow-xs ring-1 ring-sky-300 transition hover:bg-sky-50"
          >
            ← 목록으로 돌아가기
          </Link>
        </div>
      </header>

      {/* 상세 콘텐츠 */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <article className="rounded-2xl border border-amber-200/80 bg-white p-6 shadow-md sm:p-10">
          {/* 카테고리 뱃지 + 제목 */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={
                isEvent
                  ? "inline-flex rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700"
                  : "inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700"
              }
            >
              {isEvent ? "🎉 행사 · 축제" : "💰 지원금 · 혜택"}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            {item.name}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
            {item.summary}
          </p>

          {/* 핵심 정보 (기간, 장소, 대상) */}
          <section
            aria-label="기본 정보"
            className={
              isEvent
                ? "mt-6 rounded-2xl border border-orange-100 bg-orange-50/70 p-5"
                : "mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5"
            }
          >
            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="font-semibold text-stone-500">기간</dt>
                <dd className="mt-1 font-medium text-stone-900">
                  {formatPeriod(item.startDate, item.endDate)}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-stone-500">
                  {isEvent ? "장소" : "장소 / 신청처"}
                </dt>
                <dd className="mt-1 font-medium text-stone-900">
                  {item.location}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-stone-500">대상</dt>
                <dd className="mt-1 font-medium text-stone-900">
                  {item.target}
                </dd>
              </div>
            </dl>
          </section>

          {/* 상세 설명 전문 */}
          <section aria-labelledby="detail-description" className="mt-8">
            <h2
              id="detail-description"
              className="text-lg font-bold text-stone-900 sm:text-xl"
            >
              상세 설명
            </h2>
            <div className="mt-3 whitespace-pre-line text-sm leading-7 text-stone-700 sm:text-base sm:leading-8">
              {detailText}
            </div>
          </section>

          {/* 하단 버튼 영역 */}
          <div className="mt-10 flex flex-col gap-3 border-t border-stone-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl border border-stone-200 bg-stone-50 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              ← 목록으로 돌아가기
            </Link>

            <a
              href={item.link}
              target={item.link === "#" ? undefined : "_blank"}
              rel={item.link === "#" ? undefined : "noopener noreferrer"}
              className={
                isEvent
                  ? "inline-flex items-center justify-center rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-orange-600"
                  : "inline-flex items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
              }
            >
              자세히 보기 →
            </a>
          </div>
        </article>
      </main>

      {/* 하단 푸터 */}
      <footer className="mt-auto border-t border-amber-900/15 bg-white/35 backdrop-blur-xs">
        <div className="mx-auto max-w-4xl px-4 py-8 text-xs text-stone-800 sm:px-6 sm:text-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span className="font-semibold text-stone-900">데이터 출처:</span>{" "}
              {data.source}
            </p>
            <p>
              <span className="font-semibold text-stone-900">
                마지막 업데이트:
              </span>{" "}
              {data.lastUpdated}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
