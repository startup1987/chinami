import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Card } from '../components/Card';

interface PromptCardProps {
  title: string;
  description: string;
  prompt: string;
  tag: string;
  tagColor: string;
}

const PART5_PROMPT = `TOEIC Part5の英文が理解できません。

英文：
ここに英文を貼る

以下を教えてください。

1. 主語
2. 動詞
3. 目的語・補語
4. 修飾語
5. 自然な日本語訳
6. この問題で見るべき文法ポイント

300〜450点レベルの学習者にもわかるように説明してください。`;

const LISTENING_PROMPT = `このTOEICリスニング英文が聞き取れません。

英文：
ここに英文を貼る

以下を教えてください。

1. どこが聞き取りにくいか
2. 音がつながる部分
3. 弱く発音される部分
4. 意味の区切り
5. 音読練習の方法

300〜450点レベルの学習者にもわかるように説明してください。`;

const VOCAB_PROMPT = `TOEIC単語を覚えたいです。

単語：
ここに単語を貼る

以下を教えてください。

1. TOEICでよく出る意味
2. 例文
3. 覚え方
4. 似ている単語との違い
5. 1秒で意味を出すためのイメージ`;

const WEEKLY_PROMPT = `今週のTOEIC学習を振り返ります。

【学習時間】
合計：◯時間

【やったこと】
単語：
リスニング：
Part5：
短文読解：
公式問題集：

【できたこと】

【課題】

【来週の予定】
週15時間

この内容をもとに、来週の重点課題と学習配分を提案してください。
ただし、教材はスタディサプリと公式問題集を中心にしてください。`;

function PromptCard({ title, description, prompt, tag, tagColor }: PromptCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${tagColor}`}>{tag}</span>
          </div>
          <h3 className="font-bold text-gray-900 text-lg">{title}</h3>
          <p className="text-sm text-gray-500 mt-0.5">{description}</p>
        </div>
        <button
          onClick={handleCopy}
          className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            copied
              ? 'bg-green-100 text-green-700'
              : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
          }`}
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? 'コピー済み' : 'コピー'}
        </button>
      </div>
      <pre className="text-sm text-gray-700 bg-gray-50 rounded-xl p-4 whitespace-pre-wrap leading-relaxed font-sans overflow-x-auto">
        {prompt}
      </pre>
    </Card>
  );
}

export function AIPrompts() {
  const prompts: PromptCardProps[] = [
    {
      title: 'Part5 文法解析プロンプト',
      description: '英文の文構造がわからないときに使う。主語・動詞・修飾語を分解してもらう。',
      prompt: PART5_PROMPT,
      tag: 'Part5・文法',
      tagColor: 'bg-blue-100 text-blue-700',
    },
    {
      title: 'リスニング音声解析プロンプト',
      description: '聞き取れなかった英文を貼って、音の仕組みを理解する。',
      prompt: LISTENING_PROMPT,
      tag: 'リスニング',
      tagColor: 'bg-green-100 text-green-700',
    },
    {
      title: '単語暗記プロンプト',
      description: 'TOEICで重要な単語を効率的に覚える。イメージ・例文・覚え方を取得。',
      prompt: VOCAB_PROMPT,
      tag: '単語',
      tagColor: 'bg-purple-100 text-purple-700',
    },
    {
      title: '週次レビュー プロンプト',
      description: '毎週末の振り返り後、来週の学習プランをAIに提案させる。',
      prompt: WEEKLY_PROMPT,
      tag: '週次レビュー',
      tagColor: 'bg-orange-100 text-orange-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">AIプロンプト集</h1>
        <p className="text-sm text-gray-500 mt-1">
          コピーボタンで取得し、ChatGPT・Claude・Geminiなどに貼り付けてください
        </p>
      </div>

      <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100">
        <p className="text-sm text-blue-800">
          💡 使い方：英文や単語を【ここに〇〇を貼る】の部分に差し替えてから送信してください。
          週次レビュープロンプトは、週次レビュー画面から自動生成・コピーもできます。
        </p>
      </div>

      <div className="space-y-4">
        {prompts.map((p, i) => (
          <PromptCard key={i} {...p} />
        ))}
      </div>
    </div>
  );
}
