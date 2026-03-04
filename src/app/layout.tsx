import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "디자인 스펙 생성기",
  description: "PRD + Design Guide → 3인 전문가 팀 관점의 디자인 스펙 생성",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
