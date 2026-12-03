import React, { useState } from 'react';
import { DiaryProvider, useDiary } from './context/DiaryContext';
import { Sidebar } from './components/common/Sidebar';
import { ConfirmModal } from './components/common/ConfirmModal';
import { ToastContainer } from './components/common/Toast';
import { HomePage } from './pages/HomePage';
import { DailyJournalPage } from './pages/DailyJournalPage';
import { CalendarPage } from './pages/CalendarPage';
import { MoodTrackerPage } from './pages/MoodTrackerPage';
import { GratitudePage } from './pages/GratitudePage';
import { MemoryLanePage } from './pages/MemoryLanePage';
import { GrowthCornerPage } from './pages/GrowthCornerPage';
import { ScrapbookStudioPage } from './pages/ScrapbookStudioPage';
import { WeeklyRecapPage } from './pages/WeeklyRecapPage';
import { CollectionPage } from './pages/CollectionPage';
import { CustomizationPage } from './pages/CustomizationPage';
import { SettingsPage } from './pages/SettingsPage';
import { StickerGraphic } from './components/common/Decorations';

const AppShell: React.FC = () => {
  const { activePage, isLoading } = useDiary();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage />;
      case 'diary':
        return <DailyJournalPage />;
      case 'calendar':
        return <CalendarPage />;
      case 'mood':
        return <MoodTrackerPage />;
      case 'gratitude':
        return <GratitudePage />;
      case 'memories':
        return <MemoryLanePage />;
      case 'growth':
        return <GrowthCornerPage />;
      case 'scrapbook':
        return <ScrapbookStudioPage />;
      case 'recap':
        return <WeeklyRecapPage />;
      case 'collection':
        return <CollectionPage />;
      case 'customization':
        return <CustomizationPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <HomePage />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-page)] text-[var(--text-main)]">
        <div className="animate-float-slow">
          <StickerGraphic stickerId="bow" size={64} />
        </div>
        <p className="font-hand text-3xl font-bold mt-3">Opening your diary...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-page)] bg-scrapbook-dots text-[var(--text-main)]">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto">{renderPage()}</div>
      </main>

      <ConfirmModal />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <DiaryProvider>
      <AppShell />
    </DiaryProvider>
  );
}

export default App;
