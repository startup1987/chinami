"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import CardField from "@/components/CardField";
import MobileCopyBar from "@/components/MobileCopyBar";
import PromptBlock from "@/components/PromptBlock";
import { createCard } from "@/lib/cards";
import { INITIAL_TAGS } from "@/lib/tags";
import type { GeneratedCard } from "@/lib/types";

type Stage = "input" | "generating" | "confirm";

const NOTICE = "社外秘・顧客名・個人情報は入力しないでください。";
const PREVIEW_DESC =
  "ChatGPTとの会話ログを貼り付けると、次回すぐ使える完成プロンプト、使う場面、注意点、改善案、AI活用の学びを含むカードを自動生成します。";
const GEN_ERROR =
  "AI生成に失敗しました。入力内容は保持されています。時間をおいて再試行するか、会話ログを短くしてもう一度お試しください。";

// 確認画面で編集可能にする項目。
interface EditableCard {
  selected_title: string;
  summary: string;
  tags: string[];
  prompt: string;
  use_scene: string;
  required_inputs: string;
  effectiveness_reason: string;
  misunderstanding_points: string;
  improvement_ideas: string;
  learning: string;
}

export default function NewCardPage() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("input");
  const [conversationLog, setConversationLog] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [generated, setGenerated] = useState<GeneratedCard | null>(null);
  const [form, setForm] = useState<EditableCard | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  async function handleGenerate() {
    if (!conversationLog.trim()) {
      setErrorMsg("会話ログを入力してください。");
      return;
    }
    setErrorMsg(null);
    setStage("generating");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationLog }),
      });
      if (!res.ok) throw new Error("generate failed");
      const data = (await res.json()) as GeneratedCard;
      setGenerated(data);
      setForm({
        selected_title: data.selected_title,
        summary: data.summary,
        tags: data.tags.slice(0, 3),
        prompt: data.prompt,
        use_scene: data.use_scene,
        required_inputs: data.required_inputs,
        effectiveness_reason: data.effectiveness_reason,
        misunderstanding_points: data.misunderstanding_points,
        improvement_ideas: data.improvement_ideas,
        learning: data.learning,
      });
      setEditing(false);
      setStage("confirm");
    } catch {
      // 入力内容は決して消さない。入力画面に戻してエラーを表示。
      setStage("input");
      setErrorMsg(GEN_ERROR);
    }
  }

  function patch(p: Partial<EditableCard>) {
    setForm((prev) => (prev ? { ...prev, ...p } : prev));
  }

  function toggleTag(tag: string) {
    if (!form) return;
    const has = form.tags.includes(tag);
    if (has) {
      patch({ tags: form.tags.filter((t) => t !== tag) });
    } else {
      if (form.tags.length >= 3) return; // 最大3つ
      patch({ tags: [...form.tags, tag] });
    }
  }

  async function handleSave() {
    if (!form) return;
    if (!form.selected_title.trim()) {
      setSaveError("タイトルを入力してください。");
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const card = await createCard({
        title: form.selected_title.trim(),
        summary: form.summary,
        prompt: form.prompt,
        use_scene: form.use_scene,
        required_inputs: form.required_inputs,
        effectiveness_reason: form.effectiveness_reason,
        misunderstanding_points: form.misunderstanding_points,
        improvement_ideas: form.improvement_ideas,
        learning: form.learning,
        tags: form.tags,
        is_favorite: false,
      });
      router.push(`/cards/${card.id}`);
    } catch {
      setSaving(false);
      setSaveError("保存に失敗しました。Supabaseの設定を確認してください。");
    }
  }

  function handleDiscard() {
    // 破棄: 会話ログも生成結果も残さない。
    setConversationLog("");
    setGenerated(null);
    setForm(null);
    router.push("/");
  }

  // ---- 確認画面 ----
  if (stage === "confirm" && generated && form) {
    // 新規提案タグのうち、固定タグに無いものだけ提示。
    const newTagOptions = generated.new_tag_suggestions.filter(
      (t) => !INITIAL_TAGS.includes(t)
    );
    const tagOptions = [
      ...INITIAL_TAGS,
      ...newTagOptions,
      ...form.tags.filter(
        (t) => !INITIAL_TAGS.includes(t) && !newTagOptions.includes(t)
      ),
    ];

    return (
      <div className="space-y-6 pb-24 md:pb-0">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">生成結果の確認</h1>
          <button
            type="button"
            onClick={() => setEditing((e) => !e)}
            className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-neutral-100"
          >
            {editing ? "編集を終了" : "編集する"}
          </button>
        </div>
        <p className="text-sm text-neutral-500">
          保存する前に内容を確認できます。必要なら「編集する」で修正してください。
        </p>

        {/* 1. 完成プロンプト（最上部） */}
        <PromptBlock prompt={form.prompt} />
        {editing && (
          <EditableField
            label="完成プロンプト（編集）"
            value={form.prompt}
            onChange={(v) => patch({ prompt: v })}
            rows={10}
          />
        )}

        <div className="space-y-5 rounded-xl border border-neutral-200 bg-white p-5">
          {/* 2. タイトル候補3つ */}
          <section>
            <h3 className="mb-2 text-sm font-semibold text-neutral-500">
              タイトル（候補から選択 / 手入力で修正可）
            </h3>
            <div className="space-y-2">
              {generated.title_candidates.map((cand, i) => (
                <label
                  key={`${cand}-${i}`}
                  className="flex cursor-pointer items-start gap-2 text-[15px]"
                >
                  <input
                    type="radio"
                    name="title"
                    className="mt-1"
                    checked={form.selected_title === cand}
                    onChange={() => patch({ selected_title: cand })}
                  />
                  <span>{cand}</span>
                </label>
              ))}
            </div>
            <input
              type="text"
              value={form.selected_title}
              onChange={(e) => patch({ selected_title: e.target.value })}
              className="mt-3 w-full rounded-md border border-neutral-300 px-3 py-2 text-[15px] focus:border-neutral-500 focus:outline-none"
              placeholder="タイトル"
            />
          </section>

          {/* 3. 一言要約 */}
          {editing ? (
            <EditableField
              label="一言要約"
              value={form.summary}
              onChange={(v) => patch({ summary: v })}
              rows={2}
            />
          ) : (
            <CardField label="一言要約" value={form.summary} />
          )}

          {/* 4. 業務シーンタグ */}
          <section className="border-t border-neutral-100 pt-4">
            <h3 className="mb-2 text-sm font-semibold text-neutral-500">
              業務シーンタグ（最大3つ）
            </h3>
            <div className="flex flex-wrap gap-2">
              {tagOptions.map((tag) => {
                const selected = form.tags.includes(tag);
                const isNew = newTagOptions.includes(tag);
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
                    {isNew && (
                      <span className="ml-1 text-[10px] opacity-70">新規</span>
                    )}
                  </button>
                );
              })}
            </div>
            {newTagOptions.length > 0 && (
              <p className="mt-2 text-xs text-neutral-400">
                「新規」はAIが提案した新しいタグです。選択すると保存されます。
              </p>
            )}
          </section>

          {/* 5-10 */}
          <FieldOrEdit
            label="このプロンプトを使う業務シーン"
            value={form.use_scene}
            editing={editing}
            onChange={(v) => patch({ use_scene: v })}
          />
          <FieldOrEdit
            label="入力前に用意すべき情報"
            value={form.required_inputs}
            editing={editing}
            onChange={(v) => patch({ required_inputs: v })}
          />
          <FieldOrEdit
            label="なぜこのプロンプトが有効なのか"
            value={form.effectiveness_reason}
            editing={editing}
            onChange={(v) => patch({ effectiveness_reason: v })}
          />
          <FieldOrEdit
            label="AIが誤解しやすい注意点"
            value={form.misunderstanding_points}
            editing={editing}
            onChange={(v) => patch({ misunderstanding_points: v })}
          />
          <FieldOrEdit
            label="さらに精度を上げる改善案"
            value={form.improvement_ideas}
            editing={editing}
            onChange={(v) => patch({ improvement_ideas: v })}
          />
          <FieldOrEdit
            label="この会話から得たAI活用の学び"
            value={form.learning}
            editing={editing}
            onChange={(v) => patch({ learning: v })}
          />
        </div>

        {saveError && (
          <p className="text-sm text-red-600">{saveError}</p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-700 disabled:opacity-50"
          >
            {saving ? "保存中…" : "保存"}
          </button>
          <button
            type="button"
            onClick={() => setEditing((e) => !e)}
            className="rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100"
          >
            {editing ? "編集を終了" : "編集"}
          </button>
          <button
            type="button"
            onClick={handleDiscard}
            className="rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-500 transition hover:bg-neutral-100"
          >
            破棄
          </button>
        </div>

        <MobileCopyBar text={form.prompt} />
      </div>
    );
  }

  // ---- 生成中 ----
  if (stage === "generating") {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="mb-4 h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-900" />
        <p className="text-sm text-neutral-500">
          AIがノウハウカードを生成しています…
        </p>
      </div>
    );
  }

  // ---- 入力画面 ----
  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold">会話ログを貼り付ける</h1>
      <p className="text-sm leading-relaxed text-neutral-500">{PREVIEW_DESC}</p>

      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
        ⚠️ {NOTICE}
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      <textarea
        value={conversationLog}
        onChange={(e) => setConversationLog(e.target.value)}
        rows={16}
        placeholder="ChatGPTとの会話ログをここに貼り付けてください…"
        className="w-full resize-y rounded-xl border border-neutral-300 p-4 text-[15px] leading-relaxed focus:border-neutral-500 focus:outline-none"
      />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={!conversationLog.trim()}
          className="rounded-lg bg-neutral-900 px-6 py-3 text-base font-semibold text-white transition hover:bg-neutral-700 disabled:opacity-40"
        >
          {errorMsg ? "再試行" : "生成する"}
        </button>
        <span className="text-xs text-neutral-400">
          ※ 元の会話ログは保存されません。生成にのみ使用します。
        </span>
      </div>
    </div>
  );
}

function FieldOrEdit({
  label,
  value,
  editing,
  onChange,
}: {
  label: string;
  value: string;
  editing: boolean;
  onChange: (v: string) => void;
}) {
  if (editing) {
    return <EditableField label={label} value={value} onChange={onChange} />;
  }
  return <CardField label={label} value={value} />;
}

function EditableField({
  label,
  value,
  onChange,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <section className="border-t border-neutral-100 pt-4 first:border-0 first:pt-0">
      <label className="mb-1.5 block text-sm font-semibold text-neutral-500">
        {label}
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="w-full resize-y rounded-md border border-neutral-300 p-3 text-[15px] leading-relaxed focus:border-neutral-500 focus:outline-none"
      />
    </section>
  );
}
