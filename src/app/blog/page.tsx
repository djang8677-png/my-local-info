import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "블로그 | 성남시 생활 정보",
  description:
    "성남시와 경기도의 행사, 축제, 지원금 및 유용한 생활 정보를 알기 쉽게 정리한 블로그입니다.",
};

export default function BlogListPage() {
  const posts = getAllPosts();

  return (
    <div className="flex min-h-screen flex-col">
      {/* 상단 헤더 */}
      <header className="border-b border-sky-300 bg-gradient-to-r from-sky-200 via-sky-100 to-sky-200">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Link
                href="/"
                className="inline-flex items-center rounded-full bg-sky-800/10 px-3 py-1 text-xs font-semibold text-sky-900 transition hover:bg-sky-800/15"
              >
                성남시 생활 정보
              </Link>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
                우리 동네 블로그
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-stone-800 sm:text-base">
                성남시 행사 소식과 꼭 챙겨야 할 지원금 정보를 알기 쉽게 정리해
                드려요.
              </p>
            </div>

            <nav aria-label="주요 메뉴" className="flex flex-wrap gap-2">
              <Link
                href="/"
                className="rounded-full bg-white px-4 py-2 text-sm font-medium text-stone-800 shadow-xs ring-1 ring-sky-300 transition hover:bg-sky-50"
              >
                홈
              </Link>
              <Link
                href="/blog"
                className="rounded-full bg-sky-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-800"
              >
                블로그 ({posts.length})
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* 블로그 글 목록 */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-amber-200/80 bg-white p-10 text-center shadow-xs">
            <p className="text-lg font-semibold text-stone-800">
              아직 등록된 블로그 글이 없습니다.
            </p>
            <p className="mt-2 text-sm text-stone-500">
              곧 유용한 성남시 생활 정보 글이 올라올 예정입니다.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex items-center rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700"
            >
              메인으로 돌아가기
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${encodeURIComponent(post.slug)}`}
                className="group flex flex-col justify-between rounded-2xl border border-amber-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                      {post.category}
                    </span>
                    <time
                      dateTime={post.date}
                      className="text-xs font-medium text-stone-500"
                    >
                      {post.date}
                    </time>
                  </div>

                  <h2 className="mt-3 text-xl font-bold text-stone-900 transition group-hover:text-sky-700">
                    {post.title}
                  </h2>

                  {post.summary && (
                    <p className="mt-2 text-sm leading-relaxed text-stone-600">
                      {post.summary}
                    </p>
                  )}
                </div>

                <div className="mt-5 border-t border-stone-100 pt-4">
                  {post.tags.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-600"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <span className="inline-flex text-sm font-semibold text-sky-700 group-hover:underline">
                    자세히 읽기 →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      {/* 하단 푸터 */}
      <footer className="mt-auto border-t border-amber-900/15 bg-white/35 backdrop-blur-xs">
        <div className="mx-auto max-w-5xl px-4 py-8 text-xs text-stone-800 sm:px-6 sm:text-sm">
          <p className="font-semibold text-stone-900">
            성남시 생활 정보 블로그
          </p>
        </div>
      </footer>
    </div>
  );
}
