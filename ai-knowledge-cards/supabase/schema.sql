-- AI活用ノウハウカード: Supabase テーブル定義
-- Supabase の SQL Editor に貼り付けて実行してください。

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null default '',
  prompt text not null default '',
  use_scene text not null default '',
  required_inputs text not null default '',
  effectiveness_reason text not null default '',
  misunderstanding_points text not null default '',
  improvement_ideas text not null default '',
  learning text not null default '',
  tags text[] not null default '{}',
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 重要: 元の会話ログを保存するカラムは作りません。
-- （original_conversation_log のようなフィールドは意図的に存在しません）

-- 更新日での並び替えを高速にするためのインデックス
create index if not exists cards_updated_at_idx
  on public.cards (updated_at desc);

-- ===== Row Level Security =====
-- MVP はログイン無しのため、anon ロールに全操作を許可します。
-- 本番運用や複数人で使う場合は、認証を入れてポリシーを見直してください。
alter table public.cards enable row level security;

drop policy if exists "Allow anon full access to cards" on public.cards;
create policy "Allow anon full access to cards"
  on public.cards
  for all
  to anon
  using (true)
  with check (true);
