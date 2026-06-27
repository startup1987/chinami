import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI活用ノウハウカード",
  description:
    "ChatGPTとの会話ログから、実務で再利用できるAI活用ノウハウカードを生成・保存・見返すためのアプリ。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>
        <div className="min-h-screen">
          <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/90 backdrop-blur">
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
              <Link
                href="/"
                className="text-base font-semibold tracking-tight text-neutral-900 sm:text-lg"
              >
                AI活用ノウハウカード
              </Link>
              {/* カードが増えても邪魔にならない、上部のコンパクトな導線 */}
              <Link
                href="/new"
                className="shrink-0 rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-neutral-700"
              >
                ＋ 会話ログを貼り付ける
              </Link>
            </div>
          </header>
          <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
