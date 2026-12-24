import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "성남시 생활 정보 | 우리 동네 행사·축제·지원금",
  description:
    "성남시와 경기도의 이번 달 행사, 축제, 청년·출산 지원금 및 생활 혜택 정보를 한눈에 확인하세요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full scroll-smooth antialiased">
      <body className="min-h-full flex flex-col text-stone-900">
        {children}
      </body>
    </html>
  );
}
