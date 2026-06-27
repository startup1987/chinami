// 保存されるカード（Supabaseの cards テーブルに対応）。
// 重要: 元の会話ログは保存しないため、ここにログ用フィールドは存在しません。
export interface Card {
  id: string;
  title: string;
  summary: string;
  prompt: string;
  use_scene: string;
  required_inputs: string;
  effectiveness_reason: string;
  misunderstanding_points: string;
  improvement_ideas: string;
  learning: string;
  tags: string[];
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

// 新規作成・更新時にアプリ側から渡す値（id・日時はDBが管理）。
export type CardInput = Omit<Card, "id" | "created_at" | "updated_at">;

// AIが会話ログから生成する内容。保存前の確認画面で使う。
export interface GeneratedCard {
  title_candidates: string[];
  selected_title: string;
  summary: string;
  tags: string[];
  new_tag_suggestions: string[];
  prompt: string;
  use_scene: string;
  required_inputs: string;
  effectiveness_reason: string;
  misunderstanding_points: string;
  improvement_ideas: string;
  learning: string;
}
