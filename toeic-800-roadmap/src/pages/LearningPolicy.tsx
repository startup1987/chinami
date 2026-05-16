import { Card } from '../components/Card';
import { Target, BookOpen, Headphones, FileText, AlignLeft, BookMarked } from 'lucide-react';

const priorities = [
  { icon: <BookMarked size={18} className="text-blue-600" />, label: '単語', desc: 'スタディサプリ TEPPAN英単語。毎日触れて語彙の土台を作る。', bg: 'bg-blue-50' },
  { icon: <Headphones size={18} className="text-green-600" />, label: '短文リスニング', desc: 'Part1・Part2中心。英語の音に慣れ、短い文を聞き取る力をつける。', bg: 'bg-green-50' },
  { icon: <AlignLeft size={18} className="text-purple-600" />, label: '英文法・文構造把握', desc: '1文を主語・動詞・修飾語で分解して読む力を身につける。', bg: 'bg-purple-50' },
  { icon: <FileText size={18} className="text-orange-600" />, label: 'Part5', desc: '短文穴埋め。文法理解と速読の基礎になる最重要パート。', bg: 'bg-orange-50' },
  { icon: <BookOpen size={18} className="text-pink-600" />, label: '短いPart7', desc: '1〜2問の短い読解問題。今は速読より「正確に読む」練習。', bg: 'bg-pink-50' },
];

export function LearningPolicy() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">学習方針</h1>
        <p className="text-sm text-gray-500 mt-1">TOEIC 300〜450点 → 800点への戦略</p>
      </div>

      {/* Current level */}
      <Card>
        <div className="flex items-start gap-4">
          <div className="p-3 bg-yellow-50 rounded-xl">
            <Target size={24} className="text-yellow-600" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-lg mb-2">現在地の認識</h3>
            <p className="text-gray-600 leading-relaxed">
              現在の実力値は <strong className="text-gray-900">300〜450点程度</strong>です。
              この段階では、いきなり800点向けの高度な演習をする段階ではありません。
            </p>
            <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <p className="text-amber-800 font-semibold text-sm">
                📌 今は「長文を速く読む」段階ではなく、「1文を正確に読める・聞けるようにする」段階です。
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Priorities */}
      <Card title="学習優先順位">
        <div className="space-y-3">
          {priorities.map((item, i) => (
            <div key={i} className={`flex items-center gap-4 p-4 rounded-xl ${item.bg}`}>
              <div className="flex items-center justify-center w-8 h-8 bg-white rounded-full shadow-sm font-bold text-gray-700 text-sm flex-shrink-0">
                {i + 1}
              </div>
              <div className="p-2 bg-white rounded-lg flex-shrink-0">
                {item.icon}
              </div>
              <div>
                <p className="font-semibold text-gray-800">{item.label}</p>
                <p className="text-sm text-gray-600 mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Key principle */}
      <Card title="教材方針">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-1 h-full bg-blue-500 rounded-full flex-shrink-0 self-stretch min-h-[1rem]" />
            <div>
              <p className="font-semibold text-gray-800">スタディサプリ中心</p>
              <p className="text-sm text-gray-600 mt-1">
                通し模試よりも、まずはスタディサプリで基礎処理能力を上げる。
                体系的に学べる講義形式で文法・リスニングの土台を固める。
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-1 h-full bg-green-500 rounded-full flex-shrink-0 self-stretch min-h-[1rem]" />
            <div>
              <p className="font-semibold text-gray-800">公式問題集は実戦確認用</p>
              <p className="text-sm text-gray-600 mt-1">
                スタディサプリで学んだ内容を、公式問題集で実戦形式で確認する。
                解きっぱなしにせず、必ず復習・分析する。
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-1 h-full bg-purple-500 rounded-full flex-shrink-0 self-stretch min-h-[1rem]" />
            <div>
              <p className="font-semibold text-gray-800">AIを復習ツールに活用</p>
              <p className="text-sm text-gray-600 mt-1">
                間違えた問題の文構造や音の仕組みをAIに解説させる。
                「AIプロンプト集」のプロンプトを使って効率的に理解を深める。
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Weekly rhythm */}
      <Card title="週間リズム">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-xl p-4">
            <p className="font-bold text-blue-800 mb-2">平日（月〜金）</p>
            <p className="text-sm text-blue-700 font-medium">各2時間（計10時間）</p>
            <ul className="mt-2 space-y-1 text-sm text-blue-600">
              <li>• 朝：単語</li>
              <li>• 昼：Part5・文法</li>
              <li>• 夕：リスニング</li>
              <li>• 夜：復習・音読</li>
            </ul>
          </div>
          <div className="bg-green-50 rounded-xl p-4">
            <p className="font-bold text-green-800 mb-2">土曜日</p>
            <p className="text-sm text-green-700 font-medium">2.5時間</p>
            <p className="text-xs text-green-600 font-semibold mt-1 mb-2">リスニング基礎強化の日</p>
            <ul className="mt-2 space-y-1 text-sm text-green-600">
              <li>• 単語復習</li>
              <li>• Part1・Part2集中</li>
              <li>• 音読・シャドーイング</li>
            </ul>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <p className="font-bold text-purple-800 mb-2">日曜日</p>
            <p className="text-sm text-purple-700 font-medium">2.5時間</p>
            <p className="text-xs text-purple-600 font-semibold mt-1 mb-2">文法・短文読解強化の日</p>
            <ul className="mt-2 space-y-1 text-sm text-purple-600">
              <li>• 単語復習</li>
              <li>• Part5・文法集中</li>
              <li>• 短いPart7</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
