import React from 'react';
import {
  BookHeart,
  ChevronLeft,
  ChevronRight,
  Home,
  Images,
  Moon,
  Scissors,
  Search,
  Settings,
  Sprout,
  Sun,
} from 'lucide-react';
import { useDiary } from '../../context/DiaryContext';
import type { PageRoute } from '../../types/diary';
import { StickerGraphic } from './Decorations';

interface NavItem {
  id: PageRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'diary', label: 'Diary', icon: BookHeart },
  { id: 'memories', label: 'Memories', icon: Images },
  { id: 'create', label: 'Create', icon: Scissors },
  { id: 'my-space', label: 'My Space', icon: Sprout },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggleCollapse }) => {
  const {
    activePage,
    setActivePage,
    preferences,
    updatePreferences,
    setSearchOpen,
    authUser,
    authProfile,
  } = useDiary();

  const sidebarStyleClass =
    preferences.sidebarStyle === 'glass'
      ? 'bg-[var(--bg-sidebar)]/85 backdrop-blur-md'
      : preferences.sidebarStyle === 'tinted'
      ? 'bg-[var(--bg-card-alt)]'
      : 'bg-[var(--bg-sidebar)]';

  const displayName = authProfile?.displayName || preferences.userName || 'Bestie';
  const avatarUrl = authProfile?.avatarUrl || preferences.avatarUrl;

  return (
    <>
      {/* Desktop Sidebar (Clean 5-Item Navigation) */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-[var(--border-color)] transition-all duration-200 sticky top-0 h-screen ${sidebarStyleClass} ${
          collapsed ? 'w-[76px]' : 'w-60'
        }`}
      >
        {/* Brand */}
        <div className={`px-4 pt-5 pb-4 flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
          {!collapsed && (
            <button onClick={() => setActivePage('home')} className="flex items-center gap-2.5 text-left group">
              <div className="w-9 h-9 rounded-2xl bg-[var(--accent-soft)] border border-[var(--border-color)] flex items-center justify-center group-hover:scale-105 transition">
                {preferences.showStickers ? (
                  <StickerGraphic stickerId="bow" size={24} />
                ) : (
                  <BookHeart className="w-4 h-4 text-[var(--accent)]" />
                )}
              </div>
              <div>
                <div className="font-hand text-2xl font-bold leading-none text-[var(--text-main)]">
                  {preferences.diaryTitle || 'Dear Diary'}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate max-w-[120px]">
                  {authUser ? 'Cloud synced' : 'Local corner'}
                </div>
              </div>
            </button>
          )}

          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-xl hover:bg-[var(--accent-soft)] text-[var(--text-muted)] transition"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Search Trigger */}
        <div className="px-3 mb-3">
          <button
            onClick={() => setSearchOpen(true)}
            title="Global Search (Ctrl+K)"
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]/80 hover:border-[var(--accent)] text-xs text-[var(--text-muted)] transition ${
              collapsed ? 'justify-center px-2' : 'justify-between'
            }`}
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-[var(--accent)]" />
              {!collapsed && <span>Search everything...</span>}
            </span>
            {!collapsed && <kbd className="text-[10px] opacity-70">⌘K</kbd>}
          </button>
        </div>

        {/* 5 Main Navigation Items */}
        <nav className="flex-1 px-3 space-y-1.5 py-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'text-[var(--text-main)] hover:bg-[var(--accent-soft)]/70'
                } ${collapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[var(--accent)]'}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Footer: Profile & Settings + Dark Mode */}
        <div className="p-3 border-t border-[var(--border-color)] space-y-2">
          <button
            onClick={() => setActivePage('profile')}
            title="Profile & Settings"
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-2xl border transition ${
              activePage === 'profile'
                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--accent-soft)]/50'
            } ${collapsed ? 'justify-center' : ''}`}
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt={displayName} className="w-8 h-8 rounded-full object-cover shrink-0" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center font-bold text-xs shrink-0">
                {displayName.slice(0, 1).toUpperCase()}
              </div>
            )}
            {!collapsed && (
              <div className="flex-1 min-w-0 text-left">
                <div className="text-xs font-bold truncate text-[var(--text-main)]">{displayName}</div>
                <div className="text-[10px] text-[var(--text-muted)] truncate">Profile &amp; Settings</div>
              </div>
            )}
            {!collapsed && <Settings className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />}
          </button>

          <button
            onClick={() => updatePreferences({ darkMode: !preferences.darkMode })}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--accent-soft)]/50 transition ${
              collapsed ? 'justify-center px-2' : ''
            }`}
            title="Toggle light/dark mode"
          >
            {preferences.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[var(--accent)]" />}
            {!collapsed && <span>{preferences.darkMode ? 'Light Paper' : 'Night Mode'}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-sidebar)]/95 backdrop-blur-md">
        <button onClick={() => setActivePage('home')} className="flex items-center gap-2">
          {preferences.showStickers && <StickerGraphic stickerId="bow" size={24} />}
          <span className="font-hand text-2xl font-bold text-[var(--text-main)]">
            {preferences.diaryTitle || 'Dear Diary'}
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSearchOpen(true)}
            className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-main)]"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            onClick={() => updatePreferences({ darkMode: !preferences.darkMode })}
            className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-main)]"
            aria-label="Toggle theme mode"
          >
            {preferences.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[var(--accent)]" />}
          </button>
          <button
            onClick={() => setActivePage('profile')}
            className={`p-1.5 rounded-full border ${
              activePage === 'profile' ? 'border-[var(--accent)]' : 'border-[var(--border-color)]'
            } bg-[var(--bg-card)]`}
            aria-label="Profile and Settings"
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt={displayName} className="w-7 h-7 rounded-full object-cover" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center font-bold text-xs">
                {displayName.slice(0, 1).toUpperCase()}
              </div>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation (5 Touch-Friendly Tabs) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-color)] bg-[var(--bg-sidebar)]/95 backdrop-blur-md px-2 py-1.5 flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`flex flex-col items-center justify-center min-w-[56px] min-h-[46px] px-2 py-1 rounded-2xl transition ${
                isActive ? 'text-[var(--accent)] bg-[var(--accent-soft)]/70' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
