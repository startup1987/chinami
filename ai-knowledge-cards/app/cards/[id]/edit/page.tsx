"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getCard, updateCard } from "@/lib/cards";
import { INITIAL_TAGS } from "@/lib/tags";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { Card } from "@/lib/types";

interface EditForm {
  title: string;
  summary: string;
  tags: string[];
  prompt: string;
  use_scene: string;
  required_inputs: string;
  effectiveness_reason: string;
  misunderstanding_points: string;
  improvement_ideas: string;
  learning: string;
  is_favorite: boolean;
}

export default function EditCardPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();

  const [card, setCard] = useState<Card | null>(null);
  const [form, setForm] = useState<EditForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setNotFound(true);
      return;
    }
    getCard(id)
      .then((c) => {
        if (!c) {
          setNotFound(true);
          return;
        }
        setCard(c);
        setForm({
          title: c.title,
          summary: c.summary,
          tags: c.tags,
          prompt: c.prompt,
          use_scene: c.use_scene,
          required_inputs: c.required_inputs,
          effectiveness_reason: c.effectiveness_reason,
          misunderstanding_points: c.misunderstanding_points,
          improvement_ideas: c.improvement_ideas,
          learning: c.learning,
          is_favorite: c.is_favorite,
        });
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  function patch(p: Partial<EditForm>) {
    setForm((prev) => (prev ? { ...prev, ...p } : prev));
  }

  function toggleTag(tag: string) {
    if (!form) return;
    if (form.tags.includes(tag)) {
      patch({ tags: form.tags.filter((t) => t !== tag) });
    } else {
      if (form.tags.length >= 3) return;
      patch({ tags: [...form.tags, tag] });
    }
  }

  async function handleSave() {
    if (!form) return;
    if (!form.title.trim()) {
      setSaveError("タイトルを入力してください。");
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      await updateCard(id, {
        title: form.title.trim(),
        summary: form.summary,
        tags: form.tags,
        prompt: form.prompt,
        use_scene: form.use_scene,
        required_inputs: form.required_inputs,
        effectiveness_reason: form.effectiveness_reason,
        misunderstanding_points: form.misunderstanding_points,
        improvement_ideas: form.improvement_ideas,
        learning: form.learning,
        is_favorite: form.is_favorite,
      });
      router.push(`/cards/${id}`);
    } catch {
      setSaving(false);
      setSaveError("保存に失敗しました。もう一度お試しください。");
    }
  }

  if (loading) {
    return <p className="py-16 text-center text-neutral-400">読み込み中…</p>;
  }

  if (notFound || !card || !form) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-neutral-500">カードが見つかりませんでした。</p>
        <Link href="/" className="text-sm font-medium text-neutral-900 underline">
          カード一覧に戻る
        </Link>
      </div>
    );
  }

  const tagOptions = [
    ...INITIAL_TAGS,
    ...form.tags.filter((t) => !INITIAL_TAGS.includes(t)),
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">カードを編集</h1>
        <label className="flex items-center gap-2 text-sm text-neutral-600">
          <input
            type="checkbox"
            checked={form.is_favorite}
            onChange={(e) => patch({ is_favorite: e.target.checked })}
          />
          お気に入り
        </label>
      </div>

      <div className="space-y-5 rounded-xl border border-neutral-200 bg-white p-5">
        {/* タイトル */}
        <Labeled label="タイトル">
          <input
            type="text"
            value={form.title}
            onChange={(e) => patch({ title: e.target.value })}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-[15px] focus:border-neutral-500 focus:outline-none"
          />
        </Labeled>

        {/* 業務シーンタグ */}
        <Labeled label="業務シーンタグ（最大3つ）">
          <div className="flex flex-wrap gap-2">
            {tagOptions.map((tag) => {
              const selected = form.tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full border px-3 py-1 text-sm transition ${
                    selected
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-100"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </Labeled>

        {/* 一言要約 */}
        <Labeled label="一言要約">
          <Textarea value={form.summary} onChange={(v) => patch({ summary: v })} rows={2} />
        </Labeled>

        {/* 完成プロンプト: 編集前後の比較 */}
        <Labeled label="完成プロンプト（編集前後を比較）">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <p className="mb-1 text-xs font-medium text-neutral-400">編集前</p>
              <pre className="h-full min-h-[8rem] whitespace-pre-wrap break-words rounded-md border border-neutral-200 bg-neutral-50 p-3 font-sans text-sm leading-relaxed text-neutral-500">
                {card.prompt || "（空）"}
              </pre>
            </div>
            <div>
              <p className="mb-1 text-xs font-medium text-neutral-400">編集後</p>
              <textarea
                value={form.prompt}
                onChange={(e) => patch({ prompt: e.target.value })}
                rows={8}
                className="h-full min-h-[8rem] w-full resize-y rounded-md border border-neutral-300 p-3 text-sm leading-relaxed focus:border-neutral-500 focus:outline-none"
              />
            </div>
          </div>
          <p className="mt-1 text-xs text-neutral-400">
            保存すると最新プロンプトに上書きされます（過去バージョンは残りません）。
          </p>
        </Labeled>

        <Labeled label="このプロンプトを使う業務シーン">
          <Textarea value={form.use_scene} onChange={(v) => patch({ use_scene: v })} />
        </Labeled>
        <Labeled label="入力前に用意すべき情報">
          <Textarea
            value={form.required_inputs}
            onChange={(v) => patch({ required_inputs: v })}
          />
        </Labeled>
        <Labeled label="なぜこのプロンプトが有効なのか">
          <Textarea
            value={form.effectiveness_reason}
            onChange={(v) => patch({ effectiveness_reason: v })}
          />
        </Labeled>
        <Labeled label="AIが誤解しやすい注意点">
          <Textarea
            value={form.misunderstanding_points}
            onChange={(v) => patch({ misunderstanding_points: v })}
          />
        </Labeled>
        <Labeled label="さらに精度を上げる改善案">
          <Textarea
            value={form.improvement_ideas}
            onChange={(v) => patch({ improvement_ideas: v })}
          />
        </Labeled>
        <Labeled label="この会話から得たAI活用の学び">
          <Textarea value={form.learning} onChange={(v) => patch({ learning: v })} />
        </Labeled>
      </div>

      {saveError && <p className="text-sm text-red-600">{saveError}</p>}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-700 disabled:opacity-50"
        >
          {saving ? "保存中…" : "保存"}
        </button>
        <Link
          href={`/cards/${id}`}
          className="rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-100"
        >
          キャンセル
        </Link>
      </div>
    </div>
  );
}

function Labeled({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-neutral-100 pt-4 first:border-0 first:pt-0">
      <label className="mb-1.5 block text-sm font-semibold text-neutral-500">
        {label}
      </label>
      {children}
    </section>
  );
}

function Textarea({
  value,
  onChange,
  rows = 4,
}: {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      className="w-full resize-y rounded-md border border-neutral-300 p-3 text-[15px] leading-relaxed focus:border-neutral-500 focus:outline-none"
    />
  );
}
