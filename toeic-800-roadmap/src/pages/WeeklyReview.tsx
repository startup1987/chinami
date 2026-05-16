import { useState } from 'react';
import { Copy, Check, Save, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { loadData, saveWeeklyReview, generateId } from '../utils/storage';
import {
  today,
  getMondayOfWeek,
  getWeekDates,
  formatDateShort,
} from '../utils/dateUtils';
import type { WeeklyReview as WeeklyReviewType } from '../types';

const WEEKLY_TARGET_HOURS = 15;

function addWeeks(mondayStr: string, n: number): string {
  const d = new Date(mondayStr + 'T00:00:00');
  d.setDate(d.getDate() + n * 7);
  return d.toISOString().slice(0, 10);
}

export function WeeklyReview() {
  const [weekStart, setWeekStart] = useState(getMondayOfWeek(today()));
  const data = loadData();
  const weekDates = getWeekDates(weekStart);

  // Calculate actual hours from records
  const weekRecords = data.studyRecords.filter(r => weekDates.includes(r.date));
  const actualMinutes = weekRecords.reduce((s, r) => s + r.durationMinutes, 0);
  const actualHours = actualMinutes / 60;
  const achievementPct = (actualHours / WEEKLY_TARGET_HOURS) * 100;

  // Load existing review for this week
  const existingReview = data.weeklyReviews.find(r => r.weekStart === weekStart);

  const [form, setForm] = useState<Omit<WeeklyReviewType, 'id' | 'weekStart' | 'actualHours'>>({
    vocabulary: existingReview?.vocabulary ?? '',
    listening: existingReview?.listening ?? '',
    part5: existingReview?.part5 ?? '',
    shortReading: existingReview?.shortReading ?? '',
    officialBook: existingReview?.officialBook ?? '',
    achievements: existingReview?.achievements ?? '',
    challenges: existingReview?.challenges ?? '',
    nextWeekFocus: existingReview?.nextWeekFocus ?? '',
  });

  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSave = () => {
    const review: WeeklyReviewType = {
      id: existingReview?.id ?? generateId(),
      weekStart,
      actualHours,
      ...form,
    };
    saveWeeklyReview(review);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const generatePrompt = () => {
    return `今週のTOEIC学習を振り返ります。

【学習時間】
合計：${actualHours.toFixed(1)}時間（目標15時間）

【やったこと】
単語：${form.vocabulary || '未記入'}
リスニング：${form.listening || '未記入'}
Part5：${form.part5 || '未記入'}
短文読解：${form.shortReading || '未記入'}
公式問題集：${form.officialBook || '未記入'}

【できたこと】
${form.achievements || '未記入'}

【課題】
${form.challenges || '未記入'}

【来週の予定】
週15時間

この内容をもとに、来週の重点課題と学習配分を提案してください。
ただし、教材はスタディサプリと公式問題集を中心にしてください。`;
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(generatePrompt());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const endDate = weekDates[6];
  const weekLabel = `${formatDateShort(weekStart)} 〜 ${formatDateShort(endDate)}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">週次レビュー</h1>
        <p className="text-sm text-gray-500 mt-1">毎週の振り返りと次週の計画</p>
      </div>

      {/* Week selector */}
      <Card>
        <div className="flex items-center justify-between">
          <button
            onClick={() => setWeekStart(addWeeks(weekStart, -1))}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft size={18} className="text-gray-600" />
          </button>
          <div className="text-center">
            <p className="font-semibold text-gray-800">{weekLabel}</p>
            <p className="text-xs text-gray-400 mt-0.5">週の記録</p>
          </div>
          <button
            onClick={() => setWeekStart(addWeeks(weekStart, 1))}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ChevronRight size={18} className="text-gray-600" />
          </button>
        </div>
      </Card>

      {/* Week progress */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="!p-4 text-center">
          <p className="text-xs text-gray-500 mb-1">目標</p>
          <p className="text-2xl font-bold text-gray-800">15時間</p>
        </Card>
        <Card className="!p-4 text-center">
          <p className="text-xs text-gray-500 mb-1">実績</p>
          <p className={`text-2xl font-bold ${actualHours >= WEEKLY_TARGET_HOURS ? 'text-green-600' : 'text-blue-600'}`}>
            {actualHours.toFixed(1)}時間
          </p>
        </Card>
        <Card className="!p-4 text-center">
          <p className="text-xs text-gray-500 mb-1">達成率</p>
          <p className={`text-2xl font-bold ${achievementPct >= 100 ? 'text-green-600' : 'text-orange-500'}`}>
            {Math.min(achievementPct, 100).toFixed(0)}%
          </p>
        </Card>
      </div>

      <Card>
        <ProgressBar
          value={achievementPct}
          color={achievementPct >= 100 ? 'bg-green-500' : 'bg-blue-500'}
          height="h-4"
          showLabel
        />
      </Card>

      {/* Daily breakdown */}
      <Card title="日別実績">
        <div className="grid grid-cols-7 gap-1">
          {['月', '火', '水', '木', '金', '土', '日'].map((label, i) => {
            const dateStr = weekDates[i];
            const rec = weekRecords.find(r => r.date === dateStr);
            const mins = rec?.durationMinutes ?? 0;
            const h = (mins / 60).toFixed(1);
            const isToday = dateStr === today();
            return (
              <div key={i} className={`text-center p-2 rounded-xl ${isToday ? 'bg-blue-50 ring-2 ring-blue-200' : 'bg-gray-50'}`}>
                <p className="text-xs text-gray-400 font-medium">{label}</p>
                <p className={`text-sm font-bold mt-1 ${mins > 0 ? 'text-blue-700' : 'text-gray-300'}`}>
                  {mins > 0 ? `${h}h` : '-'}
                </p>
                {rec?.rating && (
                  <p className="text-xs text-yellow-400">{'★'.repeat(rec.rating)}</p>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Review form */}
      <Card title="振り返り入力">
        <div className="space-y-4">
          {[
            { key: 'vocabulary', label: '単語の実施状況' },
            { key: 'listening', label: 'リスニングの実施状況' },
            { key: 'part5', label: 'Part5の実施状況' },
            { key: 'shortReading', label: '短文読解の実施状況' },
            { key: 'officialBook', label: '公式問題集の実施状況' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input
                type="text"
                value={form[key as keyof typeof form]}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                placeholder="実施内容を入力..."
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">今週できたこと</label>
            <textarea
              value={form.achievements}
              onChange={e => setForm(f => ({ ...f, achievements: e.target.value }))}
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">今週の課題</label>
            <textarea
              value={form.challenges}
              onChange={e => setForm(f => ({ ...f, challenges: e.target.value }))}
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">来週の重点課題</label>
            <textarea
              value={form.nextWeekFocus}
              onChange={e => setForm(f => ({ ...f, nextWeekFocus: e.target.value }))}
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
            />
          </div>
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={handleSave}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${saved ? 'bg-green-500 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
            >
              <Save size={15} /> {saved ? '保存しました！' : '振り返りを保存'}
            </button>
            <button
              onClick={handleCopyPrompt}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${copied ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'コピーしました！' : 'AIプロンプトをコピー'}
            </button>
          </div>
        </div>
      </Card>

      {/* Generated prompt preview */}
      <Card title="生成されたAIプロンプト">
        <pre className="text-xs text-gray-600 bg-gray-50 rounded-xl p-4 whitespace-pre-wrap leading-relaxed font-sans">
          {generatePrompt()}
        </pre>
      </Card>
    </div>
  );
}
