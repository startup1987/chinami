import CopyButton from "./CopyButton";

// 最上部に表示する「次回すぐ使える完成プロンプト」。右上にコピーボタン（PC）。
export default function PromptBlock({ prompt }: { prompt: string }) {
  return (
    <div className="rounded-xl border border-neutral-900/10 bg-neutral-900 p-5 text-white shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-wide text-neutral-300">
          次回すぐ使える完成プロンプト
        </h2>
        <CopyButton
          text={prompt}
          className="shrink-0 rounded-md border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/20"
        />
      </div>
      <pre className="whitespace-pre-wrap break-words font-sans text-[15px] leading-relaxed text-neutral-50">
        {prompt || "（プロンプトが空です）"}
      </pre>
    </div>
  );
}
