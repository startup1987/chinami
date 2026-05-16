import { useState } from 'react';
import { Trash2, Plus, Edit2, X, Save, ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '../components/Card';
import { loadData, saveStudyRecord, deleteStudyRecord, generateId } from '../utils/storage';
import { formatDate, today } from '../utils/dateUtils';
import type { StudyRecord } from '../types';

function RecordForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Partial<StudyRecord>;
  onSave: (r: StudyRecord) => void;
  onCancel: () => void;
}) {
  const [date, setDate] = useState(initial?.date ?? today());
  const [hours, setHours] = useState(Math.floor((initial?.durationMinutes ?? 0) / 60));
  const [mins, setMins] = useState((initial?.durationMinutes ?? 0) % 60);
  const [memo, setMemo] = useState(initial?.memo ?? '');
  const [weakness, setWeakness] = useState(initial?.weakness ?? '');
  const [tomorrow, setTomorrow] = useState(initial?.tomorrow ?? '');
  const [rating, setRating] = useState(initial?.rating ?? 3);

  const handleSave = () => {
    onSave({
      id: initial?.id ?? generateId(),
      date,
      durationMinutes: hours * 60 + mins,
      completedMenuItems: initial?.completedMenuItems ?? [],
      memo,
      weakness,
      tomorrow,
      rating,
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">日付</label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">学習時間</label>
          <div className="flex items-center gap-2">
            <select
              value={hours}
              onChange={e => setHours(Number(e.target.value))}
              className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              {Array.from({ length: 9 }, (_, i) => i).map(h => (
                <option key={h} value={h}>{h}時間</option>
              ))}
            </select>
            <select
              value={mins}
              onChange={e => setMins(Number(e.target.value))}
              className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              {[0, 15, 30, 45].map(m => (
                <option key={m} value={m}>{m}分</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">今日のメモ</label>
        <textarea
          value={memo}
          onChange={e => setMemo(e.target.value)}
          rows={2}
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">今日の弱点</label>
        <textarea
          value={weakness}
          onChange={e => setWeakness(e.target.value)}
          rows={2}
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">明日やること</label>
        <textarea
          value={tomorrow}
          onChange={e => setTomorrow(e.target.value)}
          rows={2}
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">自己評価</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} onClick={() => setRating(n)} className={`text-2xl transition-transform ${rating >= n ? 'text-yellow-400 scale-110' : 'text-gray-200'}`}>★</button>
          ))}
        </div>
      </div>
      <div className="flex gap-3">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          <Save size={15} /> 保存
        </button>
        <button
          onClick={onCancel}
          className="flex items-center gap-2 bg-gray-100 text-gray-600 px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors"
        >
          <X size={15} /> キャンセル
        </button>
      </div>
    </div>
  );
}

export function StudyLog() {
  const [data, setData] = useState(loadData());
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const sorted = [...data.studyRecords].sort((a, b) => b.date.localeCompare(a.date));

  const refresh = () => setData(loadData());

  const handleSave = (record: StudyRecord) => {
    saveStudyRecord(record);
    refresh();
    setShowForm(false);
    setEditId(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('この記録を削除しますか？')) {
      deleteStudyRecord(id);
      refresh();
    }
  };

  const totalH = data.studyRecords.reduce((s, r) => s + r.durationMinutes, 0) / 60;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">学習記録</h1>
          <p className="text-sm text-gray-500 mt-1">累計 {totalH.toFixed(1)} 時間 / 700 時間</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditId(null); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} /> 追加
        </button>
      </div>

      {showForm && !editId && (
        <Card title="新しい記録">
          <RecordForm
            onSave={handleSave}
            onCancel={() => setShowForm(false)}
          />
        </Card>
      )}

      {sorted.length === 0 && !showForm && (
        <Card>
          <div className="text-center py-12 text-gray-400">
            <p className="text-4xl mb-3">📝</p>
            <p className="font-medium">まだ記録がありません</p>
            <p className="text-sm mt-1">「追加」ボタンから最初の記録をつけましょう</p>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {sorted.map(record => {
          const h = Math.floor(record.durationMinutes / 60);
          const m = record.durationMinutes % 60;
          const isEditing = editId === record.id;
          const isExpanded = expandedId === record.id;

          return (
            <Card key={record.id} className="!p-0 overflow-hidden">
              {isEditing ? (
                <div className="p-6">
                  <RecordForm
                    initial={record}
                    onSave={handleSave}
                    onCancel={() => setEditId(null)}
                  />
                </div>
              ) : (
                <>
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : record.id)}
                    className="w-full text-left p-5 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-semibold text-gray-800">{formatDate(record.date)}</span>
                          <span className="text-sm bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full font-medium">
                            {h > 0 ? `${h}時間` : ''}{m > 0 ? `${m}分` : ''}
                          </span>
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map(n => (
                              <span key={n} className={`text-sm ${record.rating >= n ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>
                            ))}
                          </div>
                        </div>
                        {record.memo && (
                          <p className="text-sm text-gray-500 mt-1 truncate">{record.memo}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {isExpanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                      </div>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-5 border-t border-gray-50">
                      <div className="pt-4 space-y-3">
                        {record.weakness && (
                          <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">弱点</p>
                            <p className="text-sm text-gray-700 mt-1">{record.weakness}</p>
                          </div>
                        )}
                        {record.tomorrow && (
                          <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">明日やること</p>
                            <p className="text-sm text-gray-700 mt-1">{record.tomorrow}</p>
                          </div>
                        )}
                        <div className="flex gap-3 pt-2">
                          <button
                            onClick={() => setEditId(record.id)}
                            className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            <Edit2 size={13} /> 編集
                          </button>
                          <button
                            onClick={() => handleDelete(record.id)}
                            className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            <Trash2 size={13} /> 削除
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
