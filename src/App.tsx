import React, { useState } from 'react';
import { DiaryProvider, useDiary } from './context/DiaryContext';
import { Sidebar } from './components/common/Sidebar';
import { ConfirmModal } from './components/common/ConfirmModal';
import { ToastContainer } from './components/common/Toast';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { AuthScreen } from './components/auth/AuthScreen';
import { OnboardingModal } from './components/auth/OnboardingModal';
import { LocalMigrationBanner } from './components/auth/LocalMigrationBanner';
import { HomePage } from './pages/HomePage';
import { DiaryHubPage } from './pages/hubs/DiaryHubPage';
import { MemoriesHubPage } from './pages/hubs/MemoriesHubPage';
import { CreateHubPage } from './pages/hubs/CreateHubPage';
import { MySpaceHubPage } from './pages/hubs/MySpaceHubPage';
import { ProfileSettingsPage } from './pages/hubs/ProfileSettingsPage';
import { StickerGraphic } from './components/common/Decorations';

const AppShell: React.FC = () => {
  const { activePage, isLoading, authUser, offlineMode, isPasswordRecovery } = useDiary();
  const [collapsed, setCollapsed] = useState(false);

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

  // Protected App Routes: require authenticated Supabase user OR explicit Offline Local Mode
  if ((!authUser && !offlineMode) || isPasswordRecovery) {
    return (
      <>
        <AuthScreen />
        <ToastContainer />
      </>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage />;
      case 'diary':
        return <DiaryHubPage />;
      case 'memories':
        return <MemoriesHubPage />;
      case 'create':
        return <CreateHubPage />;
      case 'my-space':
        return <MySpaceHubPage />;
      case 'profile':
        return <ProfileSettingsPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-page)] bg-scrapbook-dots text-[var(--text-main)]">
      <Sidebar collapsed={collapsed} onToggleCollapse={() => setCollapsed((c) => !c)} />

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8">
        <div className="max-w-6xl mx-auto">
          <LocalMigrationBanner />
          {renderPage()}
        </div>
      </main>

      <OnboardingModal />
      <GlobalSearchModal />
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
