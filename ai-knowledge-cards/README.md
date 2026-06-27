# AI活用ノウハウカード

ChatGPTなどとの会話ログから、実務で再利用できる「AI活用ノウハウカード」を生成・保存・見返すための、自分専用のWebアプリです。

単なるメモアプリではありません。AIについて学んだことを、あとから仕事で一瞬で活用できる **「完成プロンプト」「使い方」「注意点」「学び」** として蓄積することを目的にしています。

## アプリ概要

- ChatGPTとの会話ログを貼り付けると、AIがノウハウを抽出してカードを生成します。
- 「次回すぐ使える完成プロンプト」を常に最上部に表示します。
- 生成結果を確認・編集してから保存できます。
- 保存したカードはNotion風のカード一覧で見返せます。
- タグ（業務シーン）で絞り込めます。
- スマホでは閲覧・コピー・お気に入り中心で使いやすくしています。
- **元の会話ログは保存しません。** 会話ログはAI生成時にのみ使われます。

### 主な画面

| 画面 | パス | 内容 |
| --- | --- | --- |
| トップ | `/` | カード一覧、タグ絞り込み、新規作成への導線 |
| 新規作成 | `/new` | 会話ログ入力 → AI生成 → 確認・編集 → 保存 |
| カード詳細 | `/cards/[id]` | 完成プロンプト・各項目の表示、お気に入り、編集、削除 |
| カード編集 | `/cards/[id]/edit` | 各項目の編集、完成プロンプトの編集前後比較 |

## 技術構成

- Next.js（App Router） / TypeScript
- Tailwind CSS
- Supabase（カード保存）
- AI生成: Anthropic Claude API（モデル: `claude-opus-4-8`）
- Vercelデプロイを想定

## セットアップ手順

### 1. 依存関係のインストール

```bash
cd ai-knowledge-cards
npm install
```

### 2. 環境変数の設定

`.env.local.example` をコピーして `.env.local` を作成し、値を埋めます。

```bash
cp .env.local.example .env.local
```

必要な環境変数:

| 変数名 | 用途 | 公開範囲 |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | AI生成（必須） | サーバー側のみ |
| `ANTHROPIC_MODEL` | 使用モデル（任意、既定 `claude-opus-4-8`） | サーバー側のみ |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase接続（必須） | ブラウザに公開 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase接続（必須） | ブラウザに公開 |

> APIキーなどの秘密情報はコードに直書きせず、必ず `.env.local` で管理してください。`.env.local` は `.gitignore` 済みです。

### 3. Supabaseの設定

1. [Supabase](https://supabase.com/) でプロジェクトを作成します。
2. プロジェクトの **Settings → API** から `Project URL` と `anon public` キーを取得し、
   それぞれ `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` に設定します。
3. **SQL Editor** を開き、`supabase/schema.sql` の内容を貼り付けて実行します。
   - `cards` テーブルが作成されます。
   - MVPはログイン無しのため、RLSは `anon` ロールに全操作を許可する設定になっています。

> このスキーマには、元の会話ログを保存するカラムは含まれていません（意図的な設計です）。

### 4. AI APIキー（Anthropic）の設定

1. [Anthropic Console](https://console.anthropic.com/) でAPIキーを発行します。
2. `ANTHROPIC_API_KEY` に設定します。
3. （任意）別のモデルを使う場合は `ANTHROPIC_MODEL` を設定します。

### 5. ローカル起動

```bash
npm run dev
```

ブラウザで http://localhost:3000 を開きます。

本番ビルドを確認する場合:

```bash
npm run build
npm run start
```

## Vercelへのデプロイ

このリポジトリは複数のアプリを含むため、**Root Directory の指定が重要**です。

1. このブランチをGitHubにプッシュ済みであることを確認します。
2. [Vercel](https://vercel.com/) で **New Project** → このリポジトリをインポートします。
3. **Root Directory** を `ai-knowledge-cards` に設定します（ここを忘れるとビルドに失敗します）。
   - Framework Preset は自動で **Next.js** が選ばれます。
4. **Environment Variables** に以下を設定します（ローカルの `.env.local` と同じ）。
   - `ANTHROPIC_API_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - （任意）`ANTHROPIC_MODEL`
5. 事前にSupabaseの **SQL Editor** で `supabase/schema.sql` を実行しておきます。
6. **Deploy** を押します。

> 生成APIには `maxDuration = 60`（秒）を設定しています。AI生成は時間がかかる場合があるため、関数のタイムアウトに余裕のあるプランを推奨します（プランによって上限が異なります）。

## 使い方の流れ

1. アプリを開く（AI活用ノウハウカード一覧が表示される）。
2. 「会話ログを貼り付ける」を押す。
3. ChatGPTとの会話ログを貼り付ける。
4. 「生成する」を押すとAIがノウハウカードを生成する。
5. 確認画面で、最初に完成プロンプトが表示される。
6. タイトル候補3つから選ぶ（手入力で修正も可）。
7. 必要なら「編集する」で各項目を修正する。
8. 「保存」を押すとカード一覧に追加される。
9. 次回はタグで探し、完成プロンプトをコピーしてすぐ使う。

## 注意事項

> **MVPではログインなしのため、社外秘・顧客名・個人情報・具体的な案件情報は入力しないでください。**

- 会話ログ貼り付け画面にも同様の注意表示を出しています。
- 元の会話ログは保存されません。保存されるのは、AI活用ノウハウカード化された内容のみです。
- 生成後に「破棄」した場合、入力した会話ログも生成結果も保存されません。
- このRLS設定（anonに全許可）は手軽さ優先のMVP向けです。共有・本番利用時は認証の導入をおすすめします。
