import { useState, useRef } from 'react';
import { Download, Upload, Trash2, AlertTriangle } from 'lucide-react';
import { Card } from '../components/Card';
import { exportData, importData, resetData, loadData } from '../utils/storage';

export function DataManagement() {
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const data = loadData();
  const stats = {
    studyRecords: data.studyRecords.length,
    weeklyReviews: data.weeklyReviews.length,
    scoreRecords: data.scoreRecords.length,
    totalHours: (data.studyRecords.reduce((s, r) => s + r.durationMinutes, 0) / 60).toFixed(1),
  };

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `toeic800-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const json = ev.target?.result as string;
      const ok = importData(json);
      setImportStatus(ok ? 'success' : 'error');
      setTimeout(() => setImportStatus('idle'), 3000);
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleReset = () => {
    resetData();
    setShowResetConfirm(false);
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">データ管理</h1>
        <p className="text-sm text-gray-500 mt-1">データのバックアップ・復元・リセット</p>
      </div>

      {/* Stats */}
      <Card title="現在のデータ">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-blue-700">{stats.studyRecords}</p>
            <p className="text-xs text-gray-500 mt-1">学習記録</p>
          </div>
          <div className="bg-green-50 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-green-700">{stats.weeklyReviews}</p>
            <p className="text-xs text-gray-500 mt-1">週次レビュー</p>
          </div>
          <div className="bg-purple-50 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-purple-700">{stats.scoreRecords}</p>
            <p className="text-xs text-gray-500 mt-1">スコア記録</p>
          </div>
          <div className="bg-orange-50 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-orange-700">{stats.totalHours}h</p>
            <p className="text-xs text-gray-500 mt-1">累計学習時間</p>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-3">
          データはブラウザの localStorage に保存されています。ブラウザを変えると引き継がれません。
          定期的にエクスポートしてバックアップしてください。
        </p>
      </Card>

      {/* Export */}
      <Card title="エクスポート（バックアップ）">
        <p className="text-sm text-gray-600 mb-4">
          全データを JSON ファイルとしてダウンロードします。定期的にバックアップしておくことをお勧めします。
        </p>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          <Download size={16} /> JSONでエクスポート
        </button>
      </Card>

      {/* Import */}
      <Card title="インポート（復元）">
        <p className="text-sm text-gray-600 mb-4">
          エクスポートした JSON ファイルを読み込みます。
          <strong className="text-red-600"> 既存のデータは上書きされます。</strong>
        </p>
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 bg-gray-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-800 transition-colors"
          >
            <Upload size={16} /> JSONをインポート
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleImport}
          />
          {importStatus === 'success' && (
            <span className="text-green-600 text-sm font-medium">✅ インポート成功！ページをリロードしてください。</span>
          )}
          {importStatus === 'error' && (
            <span className="text-red-500 text-sm font-medium">❌ ファイルの形式が正しくありません</span>
          )}
        </div>
        {importStatus === 'success' && (
          <button
            onClick={() => window.location.reload()}
            className="mt-3 text-blue-600 text-sm hover:underline"
          >
            ページをリロード →
          </button>
        )}
      </Card>

      {/* Reset */}
      <Card className="border-2 border-red-100">
        <div className="flex items-start gap-4">
          <div className="p-2 bg-red-50 rounded-lg flex-shrink-0">
            <AlertTriangle size={20} className="text-red-500" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-1">データリセット</h3>
            <p className="text-sm text-gray-600 mb-4">
              全てのデータを削除します。この操作は<strong className="text-red-600">元に戻せません</strong>。
              リセット前に必ずエクスポートしてください。
            </p>
            {!showResetConfirm ? (
              <button
                onClick={() => setShowResetConfirm(true)}
                className="flex items-center gap-2 bg-red-50 text-red-600 border border-red-200 px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-red-100 transition-colors"
              >
                <Trash2 size={15} /> データをリセット
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-red-600">
                  本当に全データを削除しますか？この操作は取り消せません。
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={handleReset}
                    className="bg-red-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-red-700 transition-colors"
                  >
                    はい、削除する
                  </button>
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="bg-gray-100 text-gray-700 px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors"
                  >
                    キャンセル
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
