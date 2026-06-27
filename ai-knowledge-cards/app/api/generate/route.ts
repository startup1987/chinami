import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { INITIAL_TAGS } from "@/lib/tags";
import type { GeneratedCard } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-4-8";

// AIに守らせる出力スキーマ（構造化出力）。全フィールド文字列／文字列配列のみ。
const OUTPUT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    title_candidates: { type: "array", items: { type: "string" } },
    selected_title: { type: "string" },
    summary: { type: "string" },
    tags: { type: "array", items: { type: "string" } },
    new_tag_suggestions: { type: "array", items: { type: "string" } },
    prompt: { type: "string" },
    use_scene: { type: "string" },
    required_inputs: { type: "string" },
    effectiveness_reason: { type: "string" },
    misunderstanding_points: { type: "string" },
    improvement_ideas: { type: "string" },
    learning: { type: "string" },
  },
  required: [
    "title_candidates",
    "selected_title",
    "summary",
    "tags",
    "new_tag_suggestions",
    "prompt",
    "use_scene",
    "required_inputs",
    "effectiveness_reason",
    "misunderstanding_points",
    "improvement_ideas",
    "learning",
  ],
};

const SYSTEM_PROMPT = `あなたは、AI活用ノウハウを言語化するプロのプロンプトエンジニアです。
ユーザーがChatGPTなどとの「会話ログ」を貼り付けます。あなたの仕事は、その会話から学べることを抽出し、後で実務で一瞬で再利用できる「AI活用ノウハウカード」を作ることです。

# スタンス
- わかりやすさを重視する。ただし薄い要約にはしない。
- 実務でそのまま再利用できる形にする。
- 「次回すぐ使える完成プロンプト」を最優先で作る。
- 内容に応じて文章量を調整する（情報が薄い会話なら短く、濃い会話なら丁寧に）。

# 完成プロンプト（prompt）について — 最重要
- そのままコピペして使える完成形にする。抽象的な説明ではなく、実際に使える文章にする。
- 少し長くなっても精度を優先する。
- 必要に応じて、前提条件・制約条件・出力形式・批判的レビュー観点を含める。
- ユーザーが状況に合わせて埋める箇所は [ここに〇〇を入力] のようなプレースホルダで示す。

# タイトル（title_candidates / selected_title）について
- title_candidates に3つの候補を出す。
- 成果物が何かが分かるタイトルを優先する（例: KPI前提整理プロンプト / 上司向け説明文作成プロンプト / 施策優先順位づけプロンプト）。
- 長すぎず、抽象的すぎないこと。「何が作れるカードなのか」が分かること。
- selected_title には候補の中で最も適切なものを1つ選んで入れる。

# タグ（tags / new_tag_suggestions）について
- 業務シーンを表すタグを優先する。
- 基本は次の固定タグから選ぶ: ${INITIAL_TAGS.join(" / ")}
- 1カードにつき最大3つまで。tags に入れる。
- 表記ゆれを防ぐため、似た意味のタグがある場合は必ず既存（固定）タグを優先する。
- 固定タグにどうしても当てはまらない場合のみ、new_tag_suggestions に新規タグ候補を入れる（任意）。当てはまる場合は空配列にする。
- 「重要」「メモ」など曖昧で業務シーンを表さないタグは禁止。

# 各フィールドの意味
- summary: このカードの一言要約。
- use_scene: この完成プロンプトを使う業務シーン。
- required_inputs: プロンプトを使う前に手元に用意すべき情報。
- effectiveness_reason: なぜこのプロンプトが有効なのか。
- misunderstanding_points: AIが誤解しやすい注意点。
- improvement_ideas: さらに精度を上げるための改善案。
- learning: この会話から得たAI活用の学び。

# 出力ルール
- すべて日本語で書く。
- 指定されたJSONスキーマに厳密に従う。
- 会話ログに含まれる社外秘・個人情報があってもカードには転記しない。一般化・抽象化して書く。`;

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY が設定されていません。" },
      { status: 500 }
    );
  }

  let conversationLog = "";
  try {
    const body = await req.json();
    conversationLog = typeof body?.conversationLog === "string" ? body.conversationLog : "";
  } catch {
    return NextResponse.json({ error: "リクエストの形式が不正です。" }, { status: 400 });
  }

  if (!conversationLog.trim()) {
    return NextResponse.json({ error: "会話ログが空です。" }, { status: 400 });
  }

  const anthropic = new Anthropic({ apiKey });

  // SDKのバージョン差異による型不一致を避けるため params は any で組み立てる。
  const params: Record<string, unknown> = {
    model: MODEL,
    max_tokens: 16000,
    thinking: { type: "adaptive" },
    output_config: {
      effort: "medium",
      format: { type: "json_schema", schema: OUTPUT_SCHEMA },
    },
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `次のChatGPTとの会話ログから、AI活用ノウハウカードを作成してください。\n\n=== 会話ログ ここから ===\n${conversationLog}\n=== 会話ログ ここまで ===`,
      },
    ],
  };

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const message: any = await anthropic.messages.create(params as any);

    const blocks: Array<{ type: string; text?: string }> = message?.content ?? [];
    const textBlock = blocks.find((b) => b.type === "text" && typeof b.text === "string");
    const raw = textBlock?.text ?? "";

    const parsed = parseJson(raw);
    if (!parsed) {
      return NextResponse.json(
        { error: "AIの応答を解析できませんでした。もう一度お試しください。" },
        { status: 502 }
      );
    }

    const card = normalize(parsed);
    return NextResponse.json(card);
  } catch (err) {
    console.error("generate error:", err);
    return NextResponse.json(
      { error: "AI生成に失敗しました。時間をおいて再試行してください。" },
      { status: 502 }
    );
  }
}

function parseJson(raw: string): Record<string, unknown> | null {
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    // 念のためコードフェンスや前後テキストが混じった場合の保険。
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

function asString(v: unknown): string {
  return typeof v === "string" ? v : "";
}

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is string => typeof x === "string");
}

function normalize(data: Record<string, unknown>): GeneratedCard {
  const candidates = asStringArray(data.title_candidates).slice(0, 3);
  const selected = asString(data.selected_title) || candidates[0] || "無題のカード";
  return {
    title_candidates: candidates.length ? candidates : [selected],
    selected_title: selected,
    summary: asString(data.summary),
    tags: asStringArray(data.tags).slice(0, 3),
    new_tag_suggestions: asStringArray(data.new_tag_suggestions),
    prompt: asString(data.prompt),
    use_scene: asString(data.use_scene),
    required_inputs: asString(data.required_inputs),
    effectiveness_reason: asString(data.effectiveness_reason),
    misunderstanding_points: asString(data.misunderstanding_points),
    improvement_ideas: asString(data.improvement_ideas),
    learning: asString(data.learning),
  };
}
