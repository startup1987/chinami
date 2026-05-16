import { useState, useEffect } from 'react';
import { CheckCircle2, Circle, Clock, Save } from 'lucide-react';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { loadData, saveDailyCheck, saveStudyRecord, generateId } from '../utils/storage';
import {
  today,
  formatDate,
  getDayType,
  getMenuForDay,
  getTargetMinutesForDay,
} from '../utils/dateUtils';

export function TodayMenu() {
  const [data, setData] = useState(loadData());
  const todayStr = today();
  const dayType = getDayType(todayStr);
  const menu = getMenuForDay(dayType);
  const targetMins = getTargetMinutesForDay(dayType);

  const todayCheck = data.dailyChecks.find(c => c.date === todayStr);
  const [checked, setChecked] = useState<Set<string>>(new Set(todayCheck?.checkedItems ?? []));
  const [memo, setMemo] = useState('');
  const [weakness, setWeakness] = useState('');
  const [tomorrow, setTomorrow] = useState('');
  const [rating, setRating] = useState(3);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fresh = loadData();
    setData(fresh);
    const todayRec = fresh.studyRecords.find(r => r.date === todayStr);
    if (todayRec) {
      setMemo(todayRec.memo);
      setWeakness(todayRec.weakness);
      setTomorrow(todayRec.tomorrow);
      setRating(todayRec.rating);
    }
    const check = fresh.dailyChecks.find(c => c.date === todayStr);
    if (check) setChecked(new Set(check.checkedItems));
  }, [todayStr]);

  const toggleItem = (id: string) => {
    const next = new Set(checked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setChecked(next);
    saveDailyCheck({ date: todayStr, checkedItems: Array.from(next) });
    setData(loadData());
  };

  const completedMins = menu
    .filter(item => checked.has(item.id))
    .reduce((sum, item) => sum + item.duration, 0);

  const progressPct = (completedMins / targetMins) * 100;

  const handleSave = () => {
    const existingRec = data.studyRecords.find(r => r.date === todayStr);
    const record = {
      id: existingRec?.id ?? generateId(),
      date: todayStr,
      durationMinutes: completedMins,
      completedMenuItems: Array.from(checked),
      memo,
      weakness,
      tomorrow,
      rating,
    };
    saveStudyRecord(record);
    setData(loadData());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const dayLabel =
    dayType === 'saturday' ? '土曜日 ― リスニング基礎強化の日'
    : dayType === 'sunday' ? '日曜日 ― 文法・短文読解強化の日'
    : '平日';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">今日の学習メニュー</h1>
        <p className="text-sm text-gray-500 mt-1">{formatDate(todayStr)}　{dayLabel}</p>
      </div>

      {/* Progress bar */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-blue-500" />
            <span className="font-semibold text-gray-800">本日の進捗</span>
          </div>
          <span className="text-sm font-bold text-blue-600">{completedMins} / {targetMins} 分</span>
        </div>
        <ProgressBar value={progressPct} color="bg-blue-500" height="h-5" />
        {completedMins >= targetMins && (
          <p className="text-green-600 text-sm mt-2 font-medium">🎉 本日の目標達成！</p>
        )}
      </Card>

      {/* Menu items */}
      <div className="space-y-3">
        {menu.map((item, idx) => {
          const isChecked = checked.has(item.id);
          return (
            <button
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`
                w-full text-left p-4 rounded-2xl border-2 transition-all
                ${isChecked
                  ? 'border-green-300 bg-green-50'
                  : 'border-gray-100 bg-white hover:border-blue-200 hover:bg-blue-50'
                }
              `}
            >
              <div className="flex items-start gap-4">
                <div className="mt-0.5 flex-shrink-0">
                  {isChecked
                    ? <CheckCircle2 size={22} className="text-green-500" />
                    : <Circle size={22} className="text-gray-300" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                      {idx + 1}
                    </span>
                    <span className="text-xs text-gray-400">{item.time}</span>
                    <span className={`ml-auto text-xs font-medium px-2 py-0.5 rounded-full ${isChecked ? 'bg-green-100 text-green-700' : 'bg-blue-50 text-blue-600'}`}>
                      {item.duration}分
                    </span>
                  </div>
                  <p className={`font-semibold text-base ${isChecked ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                    {item.content}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">🎯 {item.purpose}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Daily record */}
      <Card title="今日の記録">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">今日のメモ</label>
            <textarea
              value={memo}
              onChange={e => setMemo(e.target.value)}
              rows={3}
              placeholder="今日学んだこと、気づいたことなど..."
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">今日の弱点</label>
            <textarea
              value={weakness}
              onChange={e => setWeakness(e.target.value)}
              rows={2}
              placeholder="難しかった点、間違えた箇所など..."
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">明日やること</label>
            <textarea
              value={tomorrow}
              onChange={e => setTomorrow(e.target.value)}
              rows={2}
              placeholder="明日の学習計画..."
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">今日の自己評価</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  onClick={() => setRating(n)}
                  className={`w-10 h-10 rounded-full text-lg transition-all ${rating >= n ? 'text-yellow-400 scale-110' : 'text-gray-200 hover:text-yellow-300'}`}
                >
                  ★
                </button>
              ))}
              <span className="ml-2 text-sm text-gray-500 self-center">{rating}/5</span>
            </div>
          </div>
          <button
            onClick={handleSave}
            className={`
              w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all
              ${saved ? 'bg-green-500 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}
            `}
          >
            <Save size={16} />
            {saved ? '保存しました！' : '記録を保存する'}
          </button>
        </div>
      </Card>
    </div>
  );
}
