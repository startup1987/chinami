"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import CardItem from "@/components/CardItem";
import { listCards } from "@/lib/cards";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { Card } from "@/lib/types";

export default function HomePage() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTag, setActiveTag] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError("config");
      return;
    }
    listCards()
      .then((rows) => setCards(rows))
      .catch(() => setError("load"))
      .finally(() => setLoading(false));
  }, []);

  // 使われているタグの一覧（重複排除）。
  const allTags = useMemo(() => {
    const set = new Set<string>();
    cards.forEach((c) => c.tags.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [cards]);

  const visibleCards = useMemo(
    () => (activeTag ? cards.filter((c) => c.tags.includes(activeTag)) : cards),
    [cards, activeTag]
  );

  function handleFavoriteChange(id: string, value: boolean) {
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, is_favorite: value } : c))
    );
  }

  if (error === "config") {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm leading-relaxed text-amber-900">
        <p className="mb-2 font-semibold">セットアップが必要です</p>
        <p>
          Supabaseの環境変数が設定されていません。<code>.env.local.example</code>{" "}
          を参考に <code>.env.local</code> を作成し、開発サーバーを再起動してください。詳しくは
          README を参照してください。
        </p>
      </div>
    );
  }

  return (
    <div>
      {loading ? (
        <p className="py-16 text-center text-neutral-400">読み込み中…</p>
      ) : error === "load" ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
          カードの読み込みに失敗しました。Supabaseの設定とテーブル作成を確認してください。
        </div>
      ) : cards.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {/* タグ絞り込み */}
          {allTags.length > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <FilterChip
                label="すべて"
                active={activeTag === null}
                onClick={() => setActiveTag(null)}
              />
              {allTags.map((t) => (
                <FilterChip
                  key={t}
                  label={t}
                  active={activeTag === t}
                  onClick={() => setActiveTag(activeTag === t ? null : t)}
                />
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCards.map((card) => (
              <CardItem
                key={card.id}
                card={card}
                onFavoriteChange={handleFavoriteChange}
              />
            ))}
          </div>

          {visibleCards.length === 0 && (
            <p className="py-12 text-center text-neutral-400">
              「{activeTag}」のカードはありません。
            </p>
          )}
        </>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-20 text-center">
      <h2 className="mb-2 text-xl font-semibold text-neutral-900">
        最初のAI活用ノウハウカードを作りましょう
      </h2>
      <p className="mb-8 max-w-md text-sm leading-relaxed text-neutral-500">
        ChatGPTとの会話ログを貼り付けると、次回すぐ使える完成プロンプトや使い方、注意点、学びをまとめたカードを自動生成します。
      </p>
      <Link
        href="/new"
        className="rounded-lg bg-neutral-900 px-6 py-3 text-base font-semibold text-white transition hover:bg-neutral-700"
      >
        会話ログを貼り付ける
      </Link>
    </div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-sm transition ${
        active
          ? "border-neutral-900 bg-neutral-900 text-white"
          : "border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-100"
      }`}
    >
      {label}
    </button>
  );
}
