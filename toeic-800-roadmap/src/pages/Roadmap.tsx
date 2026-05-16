import { Card } from '../components/Card';
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react';

interface Phase {
  period: string;
  label: string;
  scoreRange: string;
  theme: string;
  themeColor: string;
  bgColor: string;
  borderColor: string;
  priorities: string[];
  note: string;
  months: string[];
}

const PHASES: Phase[] = [
  {
    period: '2026年5月〜7月',
    label: 'Phase 1',
    scoreRange: '450点 → 550点',
    theme: '基礎固め期',
    themeColor: 'text-blue-700',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    priorities: [
      'スタディサプリ TEPPAN英単語（毎日）',
      'Part1・Part2（短文リスニング）',
      'Part5・基礎文法',
      '1文読解（文構造把握）',
      '短文リスニング・音読',
    ],
    note: 'この期間は通し模試よりも基礎処理能力を優先。スタディサプリ中心で土台を作る。',
    months: ['2026-05', '2026-06', '2026-07'],
  },
  {
    period: '2026年8月〜10月',
    label: 'Phase 2',
    scoreRange: '550点 → 630点',
    theme: '応用展開期',
    themeColor: 'text-green-700',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    priorities: [
      '引き続き単語・基礎定着',
      'Part3・Part4（長いリスニング）に着手',
      'Part7短文（150語以内）',
      '公式問題集の演習量を増やす',
      '間違い分析・弱点の深堀り',
    ],
    note: '基礎固めが完了したら、Part3・4と短いPart7に範囲を広げる。',
    months: ['2026-08', '2026-09', '2026-10'],
  },
  {
    period: '2026年11月〜2027年1月',
    label: 'Phase 3',
    scoreRange: '630点 → 720点',
    theme: '総合力強化期',
    themeColor: 'text-purple-700',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    priorities: [
      'Part3・Part4（長文リスニング）強化',
      'Part7（長文読解）に本格着手',
      '時間配分の意識を高める',
      '模試演習・復習サイクル',
      '弱点パートの集中対策',
    ],
    note: '730点を意識して、時間配分と読解スピードを高める。模試の回数を増やす。',
    months: ['2026-11', '2026-12', '2027-01'],
  },
  {
    period: '2027年2月〜4月',
    label: 'Phase 4',
    scoreRange: '720点 → 800点',
    theme: '仕上げ・完成期',
    themeColor: 'text-orange-700',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    priorities: [
      '通し模試（本番形式）を週1回以上',
      '弱点の最終仕上げ',
      'Part7の処理速度向上',
      'リスニングの取りこぼし削減',
      '本番コンディション管理',
    ],
    note: '最終仕上げフェーズ。模試→分析→弱点潰しのサイクルを徹底する。',
    months: ['2027-02', '2027-03', '2027-04'],
  },
];

const SCORE_TARGETS: Record<string, number> = {
  '2026-05': 450,
  '2026-06': 500,
  '2026-07': 540,
  '2026-08': 570,
  '2026-09': 600,
  '2026-10': 630,
  '2026-11': 660,
  '2026-12': 690,
  '2027-01': 720,
  '2027-02': 750,
  '2027-03': 780,
  '2027-04': 800,
};

function getCurrentPhaseIdx(): number {
  const now = new Date();
  const key = now.toISOString().slice(0, 7);
  for (let i = 0; i < PHASES.length; i++) {
    if (PHASES[i].months.includes(key)) return i;
  }
  if (key < PHASES[0].months[0]) return 0;
  return PHASES.length - 1;
}

export function Roadmap() {
  const currentPhaseIdx = getCurrentPhaseIdx();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">ロードマップ</h1>
        <p className="text-sm text-gray-500 mt-1">2026年5月〜2027年4月 スコア別学習計画</p>
      </div>

      {/* Overview */}
      <Card title="全体マップ">
        <div className="flex items-center gap-2 flex-wrap">
          {PHASES.map((phase, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                i === currentPhaseIdx
                  ? 'bg-blue-600 text-white ring-2 ring-blue-300 ring-offset-1'
                  : i < currentPhaseIdx
                  ? 'bg-gray-200 text-gray-500'
                  : 'bg-gray-100 text-gray-400'
              }`}>
                <span>{phase.label}</span>
                <span className="ml-1 hidden sm:inline">({phase.scoreRange})</span>
              </div>
              {i < PHASES.length - 1 && <ArrowRight size={14} className="text-gray-300" />}
            </div>
          ))}
        </div>
        {currentPhaseIdx >= 0 && (
          <p className="text-sm text-blue-600 font-medium mt-3">
            📍 現在: {PHASES[currentPhaseIdx].label} - {PHASES[currentPhaseIdx].theme}
          </p>
        )}
      </Card>

      {/* Monthly score targets */}
      <Card title="月別スコア目標">
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
          {Object.entries(SCORE_TARGETS).map(([month, score]) => {
            const now = new Date().toISOString().slice(0, 7);
            const isPast = month < now;
            const isCurrent = month === now;
            return (
              <div
                key={month}
                className={`text-center p-3 rounded-xl ${
                  isCurrent
                    ? 'bg-blue-600 text-white ring-2 ring-blue-300'
                    : isPast
                    ? 'bg-gray-100 text-gray-500'
                    : 'bg-gray-50 text-gray-700'
                }`}
              >
                <p className="text-xs mb-1">{month.slice(2).replace('-', '/')}</p>
                <p className={`text-lg font-bold ${isCurrent ? 'text-white' : isPast ? 'text-gray-400' : 'text-gray-800'}`}>
                  {score}
                </p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Phase details */}
      <div className="space-y-4">
        {PHASES.map((phase, i) => {
          const isCurrent = i === currentPhaseIdx;
          const isPast = i < currentPhaseIdx;
          return (
            <Card key={i} className={`border-2 ${isCurrent ? phase.borderColor : 'border-gray-100'}`}>
              <div className="flex items-start gap-4">
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                  isCurrent ? phase.bgColor : isPast ? 'bg-gray-100' : 'bg-gray-50'
                }`}>
                  {isPast
                    ? <CheckCircle2 size={20} className="text-gray-400" />
                    : isCurrent
                    ? <div className="w-3 h-3 rounded-full bg-blue-600 ring-4 ring-blue-200" />
                    : <Circle size={20} className="text-gray-300" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${phase.bgColor} ${phase.themeColor}`}>
                      {phase.label}
                    </span>
                    {isCurrent && (
                      <span className="text-xs font-semibold bg-blue-600 text-white px-2.5 py-0.5 rounded-full">
                        現在のフェーズ
                      </span>
                    )}
                  </div>
                  <h3 className={`font-bold text-lg ${isCurrent ? 'text-gray-900' : 'text-gray-600'}`}>
                    {phase.period}
                  </h3>
                  <p className={`text-sm font-semibold mt-0.5 ${phase.themeColor}`}>
                    {phase.theme}　{phase.scoreRange}
                  </p>
                  <div className={`mt-3 rounded-xl p-4 ${phase.bgColor}`}>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">重点学習</p>
                    <ul className="space-y-1.5">
                      {phase.priorities.map((p, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm text-gray-700">
                          <span className="text-blue-500 mt-0.5">•</span>
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-sm text-gray-500 mt-3 italic">{phase.note}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
