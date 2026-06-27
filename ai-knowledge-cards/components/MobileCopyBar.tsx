"use client";

import { useState } from "react";

// スマホ向け: 画面下部に固定する「プロンプトをコピー」ボタン。
export default function MobileCopyBar({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function handle() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-neutral-200 bg-white/95 p-3 backdrop-blur md:hidden">
      <button
        type="button"
        onClick={handle}
        className="w-full rounded-lg bg-neutral-900 px-4 py-3 text-base font-semibold text-white active:bg-neutral-700"
      >
        {copied ? "コピーしました" : "プロンプトをコピー"}
      </button>
    </div>
  );
}
