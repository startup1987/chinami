"use client";

import Link from "next/link";
import { useState } from "react";
import type { Card } from "@/lib/types";
import { setFavorite } from "@/lib/cards";
import { formatDate } from "@/lib/format";

export default function CardItem({
  card,
  onFavoriteChange,
}: {
  card: Card;
  onFavoriteChange?: (id: string, value: boolean) => void;
}) {
  const [fav, setFav] = useState(card.is_favorite);
  const [busy, setBusy] = useState(false);

  async function toggleFav() {
    if (busy) return;
    const next = !fav;
    setFav(next);
    setBusy(true);
    try {
      await setFavorite(card.id, next);
      onFavoriteChange?.(card.id, next);
    } catch {
      setFav(!next); // 失敗したら戻す
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="group relative rounded-xl border border-neutral-200 bg-white shadow-sm transition hover:border-neutral-300 hover:shadow-md">
      {/* お気に入りトグル（カード詳細への遷移とは独立） */}
      <button
        type="button"
        onClick={toggleFav}
        aria-label={fav ? "お気に入りを外す" : "お気に入りに追加"}
        className={`absolute right-2.5 top-2.5 z-10 rounded-full p-1.5 text-lg leading-none transition ${
          fav ? "text-amber-500" : "text-neutral-300 hover:text-neutral-400"
        }`}
      >
        {fav ? "★" : "☆"}
      </button>

      <Link href={`/cards/${card.id}`} className="block p-4 pr-10">
        <h3 className="mb-1.5 line-clamp-2 text-base font-semibold text-neutral-900">
          {card.title}
        </h3>

        {card.tags.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {card.tags.map((t) => (
              <span
                key={t}
                className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        {card.summary && (
          <p className="mb-3 line-clamp-2 text-sm leading-relaxed text-neutral-600">
            {card.summary}
          </p>
        )}

        <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-neutral-400">
          <span>作成 {formatDate(card.created_at)}</span>
          <span>更新 {formatDate(card.updated_at)}</span>
        </div>
      </Link>
    </div>
  );
}
