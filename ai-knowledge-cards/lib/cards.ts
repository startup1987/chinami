import { getSupabase } from "./supabase";
import type { Card, CardInput } from "./types";

const TABLE = "cards";

// 更新日が新しい順で全カードを取得。
export async function listCards(): Promise<Card[]> {
  const { data, error } = await getSupabase()
    .from(TABLE)
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Card[];
}

export async function getCard(id: string): Promise<Card | null> {
  const { data, error } = await getSupabase()
    .from(TABLE)
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as Card) ?? null;
}

export async function createCard(input: CardInput): Promise<Card> {
  const { data, error } = await getSupabase()
    .from(TABLE)
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Card;
}

export async function updateCard(
  id: string,
  patch: Partial<CardInput>
): Promise<Card> {
  const { data, error } = await getSupabase()
    .from(TABLE)
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Card;
}

export async function deleteCard(id: string): Promise<void> {
  const { error } = await getSupabase().from(TABLE).delete().eq("id", id);
  if (error) throw error;
}

// お気に入り切り替えは並び順に影響させないため updated_at は触らない。
export async function setFavorite(id: string, value: boolean): Promise<void> {
  const { error } = await getSupabase()
    .from(TABLE)
    .update({ is_favorite: value })
    .eq("id", id);
  if (error) throw error;
}
