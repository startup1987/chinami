import { useState, useEffect } from 'react';
import { Target, Clock, TrendingUp, Calendar, Star, AlertCircle } from 'lucide-react';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { loadData, saveSettings } from '../utils/storage';
import {
  today,
  formatDate,
  getMondayOfWeek,
  getWeekDates,
  getDayType,
  getMenuForDay,
  daysUntil,
  getCurrentMonthTarget,
} from '../utils/dateUtils';
import type { Page } from '../components/Layout';

const TOTAL_TARGET_HOURS = 700;
const WEEKLY_TARGET_HOURS = 15;

interface DashboardProps {
  onNavigate: (page: Page) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const [data, setData] = useState(loadData());
  const todayStr = today();
  const dayType = getDayType(todayStr);
  const todayMenu = getMenuForDay(dayType);
  const [nextIPTest, setNextIPTest] = useState(data.settings.nextIPTestDate);

  useEffect(() => {
    setData(loadData());
  }, []);

  // Cumulative study hours
  const totalMinutes = data.studyRecords.reduce((sum, r) => sum + r.durationMinutes, 0);
  const totalHours = totalMinutes / 60;
  const progressPct = (totalHours / TOTAL_TARGET_HOURS) * 100;

  // This week
  const weekStart = getMondayOfWeek(todayStr);
  const weekDates = getWeekDates(weekStart);
  const weekMinutes = data.studyRecords
    .filter(r => weekDates.includes(r.date))
    .reduce((sum, r) => sum + r.durationMinutes, 0);
  const weekHours = weekMinutes / 60;
  const weekProgressPct = (weekHours / WEEKLY_TARGET_HOURS) * 100;

  // Today's check
  const todayCheck = data.dailyChecks.find(c => c.date === todayStr);
  const checkedCount = todayCheck?.checkedItems.length ?? 0;
  const todayMenuTotal = todayMenu.length;

  // Latest score
  const sortedScores = [...data.scoreRecords].sort((a, b) => a.date.localeCompare(b.date));
  const latestScore = sortedScores[sortedScores.length - 1];

  // Month target
  const monthTarget = getCurrentMonthTarget();

  // Next IP test
  const daysToTest = nextIPTest ? daysUntil(nextIPTest) : null;

  const handleIPTestChange = (val: string) => {
    setNextIPTest(val);
    const settings = { ...data.settings, nextIPTestDate: val };
    saveSettings(settings);
    setData(d => ({ ...d, settings }));
  };

  const dayLabel = dayType === 'saturday' ? '土曜日' : dayType === 'sunday' ? '日曜日' : '平日';
  const targetMins = dayType === 'weekday' ? 120 : 150;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">ダッシュボード</h1>
        <p className="text-sm text-gray-500 mt-1">{formatDate(todayStr)}　{dayLabel}</p>
      </div>

      {/* Top KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="!p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Target size={18} className="text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">最終目標</p>
              <p className="text-lg font-bold text-gray-900">800点</p>
              <p className="text-xs text-gray-400">2027年4月</p>
            </div>
          </div>
        </Card>

        <Card className="!p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-green-50 rounded-lg">
              <TrendingUp size={18} className="text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">現在スコア</p>
              <p className="text-lg font-bold text-gray-900">
                {latestScore ? `${latestScore.total}点` : '300〜450点'}
              </p>
              {latestScore && <p className="text-xs text-gray-400">{formatDate(latestScore.date)}</p>}
            </div>
          </div>
        </Card>

        <Card className="!p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-purple-50 rounded-lg">
              <Clock size={18} className="text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">累計学習時間</p>
              <p className="text-lg font-bold text-gray-900">{totalHours.toFixed(1)}h</p>
              <p className="text-xs text-gray-400">目標 700時間</p>
            </div>
          </div>
        </Card>

        <Card className="!p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-orange-50 rounded-lg">
              <Star size={18} className="text-orange-500" />
            </div>
            <div>
              <p className="text-xs text-gray-500">今月の目標</p>
              <p className="text-lg font-bold text-gray-900">{monthTarget}点</p>
              <p className="text-xs text-gray-400">スコアロードマップ</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Progress section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="累計進捗 (700時間)">
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">{totalHours.toFixed(1)} 時間 / 700 時間</span>
              <span className="font-semibold text-blue-600">{progressPct.toFixed(1)}%</span>
            </div>
            <ProgressBar value={progressPct} color="bg-blue-500" height="h-4" />
            <p className="text-xs text-gray-400">残り {(TOTAL_TARGET_HOURS - totalHours).toFixed(1)} 時間</p>
          </div>
        </Card>

        <Card title="今週の進捗 (目標15時間)">
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">{weekHours.toFixed(1)} 時間 / 15 時間</span>
              <span className="font-semibold text-green-600">{Math.min(weekProgressPct, 100).toFixed(1)}%</span>
            </div>
            <ProgressBar
              value={weekProgressPct}
              color={weekProgressPct >= 100 ? 'bg-green-500' : 'bg-green-400'}
              height="h-4"
            />
            <p className="text-xs text-gray-400">
              {weekHours >= WEEKLY_TARGET_HOURS
                ? '🎉 今週の目標達成！'
                : `あと ${(WEEKLY_TARGET_HOURS - weekHours).toFixed(1)} 時間`}
            </p>
          </div>
        </Card>
      </div>

      {/* Today's menu & IP test */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card
          title={`今日のメニュー (${dayLabel}・${targetMins}分)`}
          titleExtra={
            <button
              onClick={() => onNavigate('today')}
              className="text-xs text-blue-600 hover:underline"
            >
              詳細 →
            </button>
          }
        >
          <div className="space-y-2">
            {todayMenu.map(item => {
              const checked = todayCheck?.checkedItems.includes(item.id) ?? false;
              return (
                <div key={item.id} className={`flex items-center gap-3 p-3 rounded-xl text-sm ${checked ? 'bg-green-50' : 'bg-gray-50'}`}>
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 ${checked ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}>
                    {checked && <svg viewBox="0 0 12 12" className="w-full h-full text-white"><path stroke="currentColor" strokeWidth="1.5" fill="none" d="M2 6l3 3 5-5" /></svg>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium truncate ${checked ? 'line-through text-gray-400' : 'text-gray-800'}`}>{item.content}</p>
                    <p className="text-xs text-gray-400">{item.time}・{item.duration}分</p>
                  </div>
                </div>
              );
            })}
            <div className="pt-2 flex items-center gap-2">
              <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                <div
                  className="h-2 bg-blue-500 rounded-full transition-all"
                  style={{ width: `${todayMenuTotal > 0 ? (checkedCount / todayMenuTotal) * 100 : 0}%` }}
                />
              </div>
              <span className="text-xs text-gray-500">{checkedCount}/{todayMenuTotal}</span>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          {/* Next IP test */}
          <Card title="次回 IPテスト予定日">
            <div className="space-y-3">
              <input
                type="date"
                value={nextIPTest}
                onChange={e => handleIPTestChange(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
              {nextIPTest && daysToTest !== null && (
                <div className={`flex items-center gap-2 p-3 rounded-xl ${daysToTest <= 7 ? 'bg-red-50' : daysToTest <= 30 ? 'bg-yellow-50' : 'bg-blue-50'}`}>
                  <AlertCircle size={16} className={daysToTest <= 7 ? 'text-red-500' : daysToTest <= 30 ? 'text-yellow-500' : 'text-blue-500'} />
                  <span className="text-sm font-medium">
                    {daysToTest > 0 ? `あと ${daysToTest} 日` : daysToTest === 0 ? '本日！' : '終了'}
                  </span>
                  <span className="text-xs text-gray-400 ml-1">{formatDate(nextIPTest)}</span>
                </div>
              )}
            </div>
          </Card>

          {/* Score snapshot */}
          <Card title="スコアスナップショット">
            {latestScore ? (
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-blue-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">Listening</p>
                  <p className="text-xl font-bold text-blue-700">{latestScore.listening}</p>
                </div>
                <div className="bg-green-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">Reading</p>
                  <p className="text-xl font-bold text-green-700">{latestScore.reading}</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">Total</p>
                  <p className="text-xl font-bold text-purple-700">{latestScore.total}</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-4 text-gray-400">
                <Calendar size={32} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm">まだスコアが記録されていません</p>
                <button
                  onClick={() => onNavigate('scores')}
                  className="text-blue-600 text-xs hover:underline mt-1"
                >
                  スコアを記録する →
                </button>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
