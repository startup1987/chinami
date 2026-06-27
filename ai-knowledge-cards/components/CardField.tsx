// ラベル付きの本文表示ブロック（詳細画面・確認画面で使用）。
export default function CardField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  if (!value?.trim()) return null;
  return (
    <section className="border-t border-neutral-100 pt-4">
      <h3 className="mb-1.5 text-sm font-semibold text-neutral-500">{label}</h3>
      <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-neutral-800">
        {value}
      </p>
    </section>
  );
}
