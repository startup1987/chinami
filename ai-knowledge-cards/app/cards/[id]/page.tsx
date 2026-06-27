"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import CardField from "@/components/CardField";
import MobileCopyBar from "@/components/MobileCopyBar";
import PromptBlock from "@/components/PromptBlock";
import { deleteCard, getCard, setFavorite } from "@/lib/cards";
import { formatDate } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { Card } from "@/lib/types";

const DELETE_CONFIRM = "このカードを削除しますか？この操作は取り消せません。";

export default function CardDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();

  const [card, setCard] = useState<Card | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setNotFound(true);
      return;
    }
    getCard(id)
      .then((c) => {
        if (!c) setNotFound(true);
        else setCard(c);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  async function toggleFav() {
    if (!card) return;
    const next = !card.is_favorite;
    setCard({ ...card, is_favorite: next });
    try {
      await setFavorite(card.id, next);
    } catch {
      setCard({ ...card, is_favorite: !next });
    }
  }

  async function handleDelete() {
    if (!card) return;
    if (!window.confirm(DELETE_CONFIRM)) return;
    setDeleting(true);
    try {
      await deleteCard(card.id);
      router.push("/");
    } catch {
      setDeleting(false);
      window.alert("削除に失敗しました。もう一度お試しください。");
    }
  }

  if (loading) {
    return <p className="py-16 text-center text-neutral-400">読み込み中…</p>;
  }

  if (notFound || !card) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-neutral-500">カードが見つかりませんでした。</p>
        <Link href="/" className="text-sm font-medium text-neutral-900 underline">
          カード一覧に戻る
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 md:pb-0">
      <Link
        href="/"
        className="inline-block text-sm text-neutral-500 hover:text-neutral-800"
      >
        ← 一覧に戻る
      </Link>

      {/* 最上部に必ず完成プロンプト */}
      <PromptBlock prompt={card.prompt} />

      <div className="space-y-5 rounded-xl border border-neutral-200 bg-white p-5">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-xl font-semibold text-neutral-900">{card.title}</h1>
          <button
            type="button"
            onClick={toggleFav}
            aria-label={card.is_favorite ? "お気に入りを外す" : "お気に入りに追加"}
            className={`shrink-0 rounded-full p-1.5 text-2xl leading-none transition ${
              card.is_favorite
                ? "text-amber-500"
                : "text-neutral-300 hover:text-neutral-400"
            }`}
          >
            {card.is_favorite ? "★" : "☆"}
          </button>
        </div>

        {card.summary && (
          <p className="text-[15px] leading-relaxed text-neutral-700">
            {card.summary}
          </p>
        )}

        {card.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {card.tags.map((t) => (
              <span
                key={t}
                className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs text-neutral-600"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        <CardField label="このプロンプトを使う業務シーン" value={card.use_scene} />
        <CardField label="入力前に用意すべき情報" value={card.required_inputs} />
        <CardField
          label="なぜこのプロンプトが有効なのか"
          value={card.effectiveness_reason}
        />
        <CardField
          label="AIが誤解しやすい注意点"
          value={card.misunderstanding_points}
        />
        <CardField label="さらに精度を上げる改善案" value={card.improvement_ideas} />
        <CardField label="この会話から得たAI活用の学び" value={card.learning} />

        <div className="flex flex-wrap gap-x-4 gap-y-0.5 border-t border-neutral-100 pt-4 text-xs text-neutral-400">
          <span>作成日 {formatDate(card.created_at)}</span>
          <span>更新日 {formatDate(card.updated_at)}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/cards/${card.id}/edit`}
          className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-700"
        >
          編集
        </Link>
        <button
          type="button"
          onClick={toggleFav}
          className="rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100"
        >
          {card.is_favorite ? "★ お気に入り中" : "☆ お気に入りに追加"}
        </button>
      </div>

      {/* 削除は誤操作防止のため詳細画面の一番下にだけ置く */}
      <div className="border-t border-neutral-200 pt-6">
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="rounded-lg border border-red-300 bg-white px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
        >
          {deleting ? "削除中…" : "このカードを削除"}
        </button>
      </div>

      <MobileCopyBar text={card.prompt} />
    </div>
  );
}
