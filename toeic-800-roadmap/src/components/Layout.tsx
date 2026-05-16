import { type ReactNode, useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  BarChart3,
  TrendingUp,
  Lightbulb,
  Map,
  Database,
  Menu,
  X,
  Target,
} from 'lucide-react';

export type Page =
  | 'dashboard'
  | 'today'
  | 'studylog'
  | 'weekly'
  | 'scores'
  | 'prompts'
  | 'policy'
  | 'roadmap'
  | 'data';

interface NavItem {
  id: Page;
  label: string;
  icon: ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'ダッシュボード', icon: <LayoutDashboard size={18} /> },
  { id: 'today', label: '今日の学習メニュー', icon: <BookOpen size={18} /> },
  { id: 'studylog', label: '学習記録', icon: <ClipboardList size={18} /> },
  { id: 'weekly', label: '週次レビュー', icon: <BarChart3 size={18} /> },
  { id: 'scores', label: 'スコア管理', icon: <TrendingUp size={18} /> },
  { id: 'prompts', label: 'AIプロンプト集', icon: <Lightbulb size={18} /> },
  { id: 'policy', label: '学習方針', icon: <Target size={18} /> },
  { id: 'roadmap', label: 'ロードマップ', icon: <Map size={18} /> },
  { id: 'data', label: 'データ管理', icon: <Database size={18} /> },
];

interface LayoutProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  children: ReactNode;
}

export function Layout({ currentPage, onNavigate, children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-100 shadow-sm
          transform transition-transform duration-200
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:relative lg:translate-x-0 lg:flex lg:flex-col
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-bold">T8</span>
          </div>
          <div>
            <div className="text-sm font-bold text-gray-900 leading-tight">TOEIC 800</div>
            <div className="text-xs text-gray-500">Roadmap</div>
          </div>
          <button
            className="ml-auto lg:hidden text-gray-400 hover:text-gray-600"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setSidebarOpen(false);
              }}
              className={`
                w-full flex items-center gap-3 px-6 py-3 text-sm transition-colors
                ${currentPage === item.id
                  ? 'bg-blue-50 text-blue-700 font-medium border-r-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }
              `}
            >
              <span className={currentPage === item.id ? 'text-blue-600' : 'text-gray-400'}>
                {item.icon}
              </span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100">
          <p className="text-xs text-gray-400 text-center">目標：2027年4月 TOEIC 800点</p>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar (mobile) */}
        <header className="lg:hidden bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-500 hover:text-gray-700"
          >
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
              <span className="text-white text-xs font-bold">T8</span>
            </div>
            <span className="font-semibold text-gray-800 text-sm">TOEIC 800 Roadmap</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
