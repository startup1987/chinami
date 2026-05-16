import { useState } from 'react';
import { Layout, type Page } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { TodayMenu } from './pages/TodayMenu';
import { StudyLog } from './pages/StudyLog';
import { WeeklyReview } from './pages/WeeklyReview';
import { ScoreManager } from './pages/ScoreManager';
import { AIPrompts } from './pages/AIPrompts';
import { LearningPolicy } from './pages/LearningPolicy';
import { Roadmap } from './pages/Roadmap';
import { DataManagement } from './pages/DataManagement';

function App() {
  const [page, setPage] = useState<Page>('dashboard');

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard onNavigate={setPage} />;
      case 'today': return <TodayMenu />;
      case 'studylog': return <StudyLog />;
      case 'weekly': return <WeeklyReview />;
      case 'scores': return <ScoreManager />;
      case 'prompts': return <AIPrompts />;
      case 'policy': return <LearningPolicy />;
      case 'roadmap': return <Roadmap />;
      case 'data': return <DataManagement />;
      default: return <Dashboard onNavigate={setPage} />;
    }
  };

  return (
    <Layout currentPage={page} onNavigate={setPage}>
      {renderPage()}
    </Layout>
  );
}

export default App;
