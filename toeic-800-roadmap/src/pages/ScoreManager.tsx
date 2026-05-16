import { useState } from 'react';
import { Plus, Trash2, Edit2, X, Save } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { Card } from '../components/Card';
import { loadData, saveScoreRecord, deleteScoreRecord, generateId } from '../utils/storage';
import { formatDate, SCORE_ROADMAP } from '../utils/dateUtils';
import type { ScoreRecord } from '../types';

function ScoreForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Partial<ScoreRecord>;
  onSave: (r: ScoreRecord) => void;
  onCancel: () => void;
}) {
  const [date, setDate] = useState(initial?.date ?? new Date().toISOString().slice(0, 10));
  const [listening, setListening] = useState(initial?.listening ?? 250);
  const [reading, setReading] = useState(initial?.reading ?? 200);
  const [impression, setImpression] = useState(initial?.impression ?? '');
  const [nextChallenge, setNextChallenge] = useState(initial?.nextChallenge ?? '');

  const total = listening + reading;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">受験日</label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
        <div className="bg-blue-50 rounded-xl p-3 flex items-center justify-center">
          <div className="text-center">
            <p className="text-xs text-gray-500">合計スコア</p>
            <p className="text-3xl font-bold text-blue-700">{total}</p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Listeningスコア</label>
          <input
            type="number"
            value={listening}
            onChange={e => setListening(Number(e.target.value))}
            min={5}
            max={495}
            step={5}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Readingスコア</label>
          <input
            type="number"
            value={reading}
            onChange={e => setReading(Number(e.target.value))}
            min={5}
            max={495}
            step={5}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">感想</label>
        <textarea
          value={impression}
          onChange={e => setImpression(e.target.value)}
          rows={2}
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">次回に向けた課題</label>
        <textarea
          value={nextChallenge}
          onChange={e => setNextChallenge(e.target.value)}
          rows={2}
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
        />
      </div>
      <div className="flex gap-3">
        <button
          onClick={() => onSave({ id: initial?.id ?? generateId(), date, listening, reading, total, impression, nextChallenge })}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700"
        >
          <Save size={15} /> 保存
        </button>
        <button
          onClick={onCancel}
          className="flex items-center gap-2 bg-gray-100 text-gray-600 px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-200"
        >
          <X size={15} /> キャンセル
        </button>
      </div>
    </div>
  );
}

export function ScoreManager() {
  const [data, setData] = useState(loadData());
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const sorted = [...data.scoreRecords].sort((a, b) => a.date.localeCompare(b.date));

  const refresh = () => setData(loadData());

  const handleSave = (record: ScoreRecord) => {
    saveScoreRecord(record);
    refresh();
    setShowForm(false);
    setEditId(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('このスコア記録を削除しますか？')) {
      deleteScoreRecord(id);
      refresh();
    }
  };

  // Build chart data: merge roadmap targets + actual scores
  const chartData = SCORE_ROADMAP.map(rm => {
    const actual = sorted.find(s => s.date.startsWith(rm.month));
    return {
      month: rm.month.slice(0, 7),
      target: rm.target,
      actual: actual ? actual.total : null,
      listening: actual ? actual.listening : null,
      reading: actual ? actual.reading : null,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">スコア管理</h1>
          <p className="text-sm text-gray-500 mt-1">目標：2027年4月に800点達成</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditId(null); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700"
        >
          <Plus size={16} /> スコア追加
        </button>
      </div>

      {showForm && !editId && (
        <Card title="新しいスコアを記録">
          <ScoreForm onSave={handleSave} onCancel={() => setShowForm(false)} />
        </Card>
      )}

      {/* Chart */}
      <Card title="スコア推移グラフ（実績 vs 目標）">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 10 }}
                tickFormatter={v => v.slice(2)}
              />
              <YAxis domain={[0, 900]} tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(value: unknown, name?: string | number) => {
                  if (value == null) return ['-', String(name ?? '')];
                  const n = String(name ?? '');
                  const labels: Record<string, string> = { target: '目標', actual: '実績Total', listening: 'Listening', reading: 'Reading' };
                  return [`${value}点`, labels[n] ?? n];
                }}
              />
              <Legend formatter={(v: string) => ({ target: '目標', actual: '実績Total', listening: 'Listening', reading: 'Reading' }[v] ?? v)} />
              <ReferenceLine y={800} stroke="#f59e0b" strokeDasharray="5 5" label={{ value: '800点', fontSize: 10, fill: '#f59e0b' }} />
              <Line type="monotone" dataKey="target" stroke="#94a3b8" strokeDasharray="5 5" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="actual" stroke="#3b82f6" strokeWidth={2.5} dot={{ fill: '#3b82f6', r: 5 }} connectNulls={false} />
              <Line type="monotone" dataKey="listening" stroke="#10b981" strokeWidth={1.5} dot={{ fill: '#10b981', r: 3 }} connectNulls={false} />
              <Line type="monotone" dataKey="reading" stroke="#f97316" strokeWidth={1.5} dot={{ fill: '#f97316', r: 3 }} connectNulls={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Target roadmap */}
      <Card title="目標スコアロードマップ">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-2 px-3 text-gray-500 font-medium">期間</th>
                <th className="text-right py-2 px-3 text-gray-500 font-medium">目標</th>
                <th className="text-right py-2 px-3 text-gray-500 font-medium">実績</th>
                <th className="text-right py-2 px-3 text-gray-500 font-medium">差</th>
              </tr>
            </thead>
            <tbody>
              {SCORE_ROADMAP.map(rm => {
                const actual = sorted.find(s => s.date.startsWith(rm.month));
                const diff = actual ? actual.total - rm.target : null;
                return (
                  <tr key={rm.month} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-2 px-3 text-gray-700">{rm.month.replace('-', '年')}月</td>
                    <td className="py-2 px-3 text-right font-medium text-gray-800">{rm.target}</td>
                    <td className="py-2 px-3 text-right font-bold text-blue-600">{actual ? actual.total : '―'}</td>
                    <td className={`py-2 px-3 text-right text-sm font-medium ${diff === null ? 'text-gray-300' : diff >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                      {diff !== null ? (diff >= 0 ? `+${diff}` : diff) : '―'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Score list */}
      <div className="space-y-3">
        {sorted.length === 0 && !showForm && (
          <Card>
            <div className="text-center py-12 text-gray-400">
              <p className="text-4xl mb-3">📊</p>
              <p className="font-medium">スコア記録がありません</p>
              <p className="text-sm mt-1">IPテスト受験後に記録しましょう</p>
            </div>
          </Card>
        )}
        {sorted.reverse().map(record => {
          const isEditing = editId === record.id;
          return (
            <Card key={record.id}>
              {isEditing ? (
                <ScoreForm initial={record} onSave={handleSave} onCancel={() => setEditId(null)} />
              ) : (
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-gray-500 mb-2">{formatDate(record.date)}</p>
                      <div className="flex gap-4">
                        <div className="text-center">
                          <p className="text-xs text-gray-400">Listening</p>
                          <p className="text-2xl font-bold text-green-600">{record.listening}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-400">Reading</p>
                          <p className="text-2xl font-bold text-orange-500">{record.reading}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-400">Total</p>
                          <p className="text-2xl font-bold text-blue-700">{record.total}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => setEditId(record.id)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit2 size={15} />
                      </button>
                      <button onClick={() => handleDelete(record.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  {record.impression && (
                    <p className="text-sm text-gray-600 mt-3 pt-3 border-t border-gray-50">{record.impression}</p>
                  )}
                  {record.nextChallenge && (
                    <p className="text-sm text-gray-500 mt-2 italic">→ {record.nextChallenge}</p>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
