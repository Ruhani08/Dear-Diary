import React from 'react';
import {
  BookHeart,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FolderHeart,
  HeartHandshake,
  Home,
  Images,
  Menu,
  Moon,
  Palette,
  Scissors,
  Settings,
  SmilePlus,
  Sparkles,
  Sprout,
  Sun,
  X,
} from 'lucide-react';
import { useDiary } from '../../context/DiaryContext';
import type { PageRoute } from '../../types/diary';
import { StickerGraphic } from './Decorations';

interface NavItem {
  id: PageRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'diary', label: 'My Diary', icon: BookHeart },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'mood', label: 'Mood Tracker', icon: SmilePlus },
  { id: 'gratitude', label: 'Gratitude Journal', icon: HeartHandshake },
  { id: 'memories', label: 'Memory Lane', icon: Images },
  { id: 'growth', label: 'Growth Corner', icon: Sprout },
  { id: 'scrapbook', label: 'Scrapbook Studio', icon: Scissors },
  { id: 'recap', label: 'Weekly Recap', icon: Sparkles },
  { id: 'collection', label: 'My Collection', icon: FolderHeart },
  { id: 'customization', label: 'Customization', icon: Palette },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  setMobileOpen,
}) => {
  const { activePage, setActivePage, preferences, updatePreferences, journalingStreak } = useDiary();

  const handleSelect = (id: PageRoute) => {
    setActivePage(id);
    setMobileOpen(false);
  };

  const sidebarStyleClass =
    preferences.sidebarStyle === 'glass'
      ? 'bg-[var(--bg-sidebar)]/80 backdrop-blur-md'
      : preferences.sidebarStyle === 'tinted'
      ? 'bg-[var(--bg-card-alt)]'
      : 'bg-[var(--bg-sidebar)]';

  const navContent = (isMobileDrawer = false) => (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className={`px-4 pt-5 pb-4 flex items-center ${collapsed && !isMobileDrawer ? 'justify-center' : 'justify-between'}`}>
        {(!collapsed || isMobileDrawer) && (
          <button
            onClick={() => handleSelect('home')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] border border-[var(--border-color)] flex items-center justify-center shadow-xs group-hover:scale-105 transition">
              {preferences.showStickers ? <StickerGraphic stickerId="bow" size={28} /> : <BookHeart className="w-5 h-5 text-[var(--accent)]" />}
            </div>
            <div>
              <div className="font-hand text-2xl font-bold leading-none text-[var(--text-main)]">
                {preferences.diaryTitle || 'Dear Diary'}
              </div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                {preferences.userName ? `${preferences.userName}'s little corner` : 'digital scrapbook'}
              </div>
            </div>
          </button>
        )}

        {isMobileDrawer ? (
          <button
            onClick={() => setMobileOpen(false)}
            className="p-2 rounded-xl hover:bg-[var(--accent-soft)] text-[var(--text-muted)]"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-xl hover:bg-[var(--accent-soft)] text-[var(--text-muted)] transition"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-2.5 space-y-1 py-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              title={collapsed && !isMobileDrawer ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-[var(--accent)] text-white shadow-sm'
                  : 'text-[var(--text-main)] hover:bg-[var(--accent-soft)]/70'
              } ${collapsed && !isMobileDrawer ? 'justify-center px-2' : ''}`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[var(--accent)]'}`} />
              {(!collapsed || isMobileDrawer) && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Footer Info & Mode Toggle */}
      <div className="p-3 border-t border-[var(--border-color)] space-y-2">
        {(!collapsed || isMobileDrawer) && journalingStreak > 0 && (
          <div className="px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)] font-medium">Gentle streak</span>
            <span className="font-bold text-[var(--accent)]">✨ {journalingStreak} {journalingStreak === 1 ? 'day' : 'days'}</span>
          </div>
        )}

        <button
          onClick={() => updatePreferences({ darkMode: !preferences.darkMode })}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--accent-soft)]/60 text-xs font-semibold text-[var(--text-main)] transition ${
            collapsed && !isMobileDrawer ? 'justify-center px-2' : ''
          }`}
          title="Toggle light/dark mode"
        >
          {preferences.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[var(--accent)]" />}
          {(!collapsed || isMobileDrawer) && (
            <span>{preferences.darkMode ? 'Light Paper Mode' : 'Cozy Night Mode'}</span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-[var(--border-color)] transition-all duration-200 sticky top-0 h-screen ${sidebarStyleClass} ${
          collapsed ? 'w-[74px]' : 'w-64'
        }`}
      >
        {navContent(false)}
      </aside>

      {/* Mobile Header Bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-sidebar)]/95 backdrop-blur-md">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-main)]"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button onClick={() => handleSelect('home')} className="flex items-center gap-2">
          <span className="font-hand text-2xl font-bold text-[var(--text-main)]">
            {preferences.diaryTitle || 'Dear Diary'}
          </span>
          {preferences.showStickers && <StickerGraphic stickerId="bow" size={24} />}
        </button>

        <button
          onClick={() => updatePreferences({ darkMode: !preferences.darkMode })}
          className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-main)]"
          aria-label="Toggle theme mode"
        >
          {preferences.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[var(--accent)]" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/35 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className={`relative z-10 w-72 max-w-[85vw] h-full border-r border-[var(--border-color)] ${sidebarStyleClass}`}>
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
