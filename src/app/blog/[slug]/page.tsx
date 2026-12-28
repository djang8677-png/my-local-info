import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getAllPosts, getPostBySlug } from "@/lib/posts";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return {
      title: "글을 찾을 수 없습니다 | 성남시 생활 정보",
    };
  }

  return {
    title: `${post.title} | 성남시 생활 정보 블로그`,
    description: post.summary,
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* 상단 헤더 */}
      <header className="border-b border-sky-300 bg-gradient-to-r from-sky-200 via-sky-100 to-sky-200">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-5 sm:px-6">
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-stone-900 transition hover:text-sky-800 sm:text-xl"
          >
            성남시 생활 정보
          </Link>

          <nav aria-label="주요 메뉴" className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center rounded-full bg-white px-4 py-2 text-sm font-medium text-stone-800 shadow-xs ring-1 ring-sky-300 transition hover:bg-sky-50"
            >
              홈
            </Link>
            <Link
              href="/blog"
              className="inline-flex items-center rounded-full bg-sky-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-800"
            >
              블로그
            </Link>
          </nav>
        </div>
      </header>

      {/* 블로그 상세 본문 */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <article className="rounded-2xl border border-amber-200/80 bg-white p-6 shadow-md sm:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800">
              {post.category}
            </span>
            <time
              dateTime={post.date}
              className="text-xs font-medium text-stone-500 sm:text-sm"
            >
              {post.date}
            </time>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            {post.title}
          </h1>

          {post.summary && (
            <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
              {post.summary}
            </p>
          )}

          {post.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <hr className="my-6 border-stone-200" />

          <div className="prose prose-stone max-w-none prose-headings:font-bold prose-a:text-sky-700">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {post.content}
            </ReactMarkdown>
          </div>

          <div className="mt-10 border-t border-stone-100 pt-6">
            <Link
              href="/blog"
              className="inline-flex items-center justify-center rounded-xl border border-stone-200 bg-stone-50 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              ← 블로그 목록으로 돌아가기
            </Link>
          </div>
        </article>
      </main>

      {/* 하단 푸터 */}
      <footer className="mt-auto border-t border-amber-900/15 bg-white/35 backdrop-blur-xs">
        <div className="mx-auto max-w-4xl px-4 py-8 text-xs text-stone-800 sm:px-6 sm:text-sm">
          <p className="font-semibold text-stone-900">
            성남시 생활 정보 블로그
          </p>
        </div>
      </footer>
    </div>
  );
}
