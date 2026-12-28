import Link from "next/link";
import { formatPeriod, getLocalInfo } from "@/lib/local-info";

export default function Home() {
  const data = getLocalInfo();
  const events = data.items.filter((item) => item.category === "행사");
  const benefits = data.items.filter((item) => item.category === "혜택");

  return (
    <div className="flex min-h-screen flex-col">
      {/* 상단 헤더 */}
      <header className="border-b border-sky-300 bg-gradient-to-r from-sky-200 via-sky-100 to-sky-200">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center rounded-full bg-sky-800/10 px-3 py-1 text-xs font-semibold text-sky-900">
                우리 동네 생활 정보
              </span>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
                성남시 생활 정보
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-stone-800 sm:text-base">
                이번 달 즐길 만한 행사·축제와 놓치면 아까운 지원금 혜택을
                한눈에 모아두었어요.
              </p>
            </div>

            <nav aria-label="섹션 바로가기" className="flex flex-wrap gap-2">
              <a
                href="#events"
                className="rounded-full bg-white px-4 py-2 text-sm font-medium text-orange-700 shadow-xs ring-1 ring-orange-200 transition hover:bg-orange-50"
              >
                행사 · 축제 ({events.length})
              </a>
              <a
                href="#benefits"
                className="rounded-full bg-white px-4 py-2 text-sm font-medium text-emerald-700 shadow-xs ring-1 ring-emerald-200 transition hover:bg-emerald-50"
              >
                지원금 · 혜택 ({benefits.length})
              </a>
              <Link
                href="/blog"
                className="rounded-full bg-sky-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-800"
              >
                블로그
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-12 px-4 py-10 sm:px-6 sm:py-12">
        {/* 이번 달 행사/축제 섹션 */}
        <section id="events" aria-labelledby="events-heading">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-lg"
              >
                🎉
              </span>
              <div>
                <h2
                  id="events-heading"
                  className="text-xl font-bold text-stone-900 sm:text-2xl"
                >
                  이번 달 행사 · 축제
                </h2>
                <p className="text-xs text-stone-800 sm:text-sm">
                  가족, 친구들과 함께 다녀오기 좋은 성남시 행사 소식
                </p>
              </div>
            </div>
            <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-orange-800 shadow-xs">
              총 {events.length}건
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((item) => (
              <Link
                key={item.id}
                href="/blog"
                className="group flex flex-col justify-between rounded-2xl border border-orange-100 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
                      {item.category}
                    </span>
                    <span className="text-xs font-medium text-stone-500">
                      {formatPeriod(item.startDate, item.endDate)}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-stone-900 transition group-hover:text-orange-700">
                    {item.name}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-5 border-t border-stone-100 pt-4">
                  <dl className="space-y-1.5 text-xs text-stone-600 sm:text-sm">
                    <div className="flex gap-2">
                      <dt className="shrink-0 font-semibold text-stone-500">
                        장소
                      </dt>
                      <dd className="text-stone-800">{item.location}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="shrink-0 font-semibold text-stone-500">
                        대상
                      </dt>
                      <dd className="text-stone-800">{item.target}</dd>
                    </div>
                  </dl>

                  <span className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-700 transition group-hover:bg-orange-100">
                    자세히 보기 →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 지원금/혜택 섹션 */}
        <section id="benefits" aria-labelledby="benefits-heading">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-lg"
              >
                💰
              </span>
              <div>
                <h2
                  id="benefits-heading"
                  className="text-xl font-bold text-stone-900 sm:text-2xl"
                >
                  지원금 · 혜택 정보
                </h2>
                <p className="text-xs text-stone-800 sm:text-sm">
                  조건만 맞으면 꼭 챙겨야 할 성남시·경기도 지원 정책
                </p>
              </div>
            </div>
            <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-xs">
              총 {benefits.length}건
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {benefits.map((item) => (
              <Link
                key={item.id}
                href="/blog"
                className="group flex flex-col justify-between rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {item.category}
                    </span>
                    <span className="text-xs font-medium text-stone-500">
                      {formatPeriod(item.startDate, item.endDate)}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-stone-900 transition group-hover:text-emerald-700 sm:text-xl">
                    {item.name}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-5 border-t border-stone-100 pt-4">
                  <dl className="space-y-1.5 text-xs text-stone-600 sm:text-sm">
                    <div className="flex gap-2">
                      <dt className="shrink-0 font-semibold text-stone-500">
                        대상
                      </dt>
                      <dd className="text-stone-800">{item.target}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="shrink-0 font-semibold text-stone-500">
                        신청처
                      </dt>
                      <dd className="text-stone-800">{item.location}</dd>
                    </div>
                  </dl>

                  <span className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition group-hover:bg-emerald-100">
                    지원 내용 보기 →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* 하단 푸터 */}
      <footer className="mt-auto border-t border-amber-900/15 bg-white/35 backdrop-blur-xs">
        <div className="mx-auto max-w-5xl px-4 py-8 text-xs text-stone-800 sm:px-6 sm:text-sm">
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
          <p className="mt-3 text-xs text-stone-700">
            ※ 현재 화면의 정보는 샘플 데이터이며, 추후 공공데이터포털 API
            연동을 통해 자동으로 최신 정보로 업데이트될 예정입니다.
          </p>
        </div>
      </footer>
    </div>
  );
}
