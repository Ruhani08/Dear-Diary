import React from 'react';
import { Disc3, Grid3X3, Hourglass, Images, Shuffle } from 'lucide-react';
import { useDiary } from '../../context/DiaryContext';
import type { MemoriesTab } from '../../types/diary';
import { LittleThingsMuseumPage } from '../memories/LittleThingsMuseumPage';
import { TakeMeBackPage } from '../memories/TakeMeBackPage';
import { TimeCapsulesPage } from '../memories/TimeCapsulesPage';
import { SoundtrackPage } from '../memories/SoundtrackPage';
import { LifeInPixelsPage } from '../memories/LifeInPixelsPage';
import { getTodayDateStr } from '../../utils/dateUtils';

export const MemoriesHubPage: React.FC = () => {
  const { memoriesTab, setMemoriesTab, timeCapsules } = useDiary();
  const todayStr = getTodayDateStr();
  const readyCapsules = timeCapsules.filter((c) => c.status === 'sealed' && c.unlockDate <= todayStr).length;

  const tabs: { id: MemoriesTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'museum', label: 'Little Things Museum', icon: Images },
    { id: 'take-me-back', label: 'Take Me Back', icon: Shuffle },
    { id: 'capsules', label: 'Time Capsules', icon: Hourglass, badge: readyCapsules > 0 ? readyCapsules : undefined },
    { id: 'soundtrack', label: 'Soundtrack', icon: Disc3 },
    { id: 'pixels', label: 'Life in Pixels', icon: Grid3X3 },
  ];

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-hand text-4xl font-bold text-[var(--text-main)]">Memories</h1>
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = memoriesTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setMemoriesTab(t.id)}
                className={`px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition ${
                  active
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-[var(--accent-soft)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                {t.badge && (
                  <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px]">
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {memoriesTab === 'museum' && <LittleThingsMuseumPage />}
      {memoriesTab === 'take-me-back' && <TakeMeBackPage />}
      {memoriesTab === 'capsules' && <TimeCapsulesPage />}
      {memoriesTab === 'soundtrack' && <SoundtrackPage />}
      {memoriesTab === 'pixels' && <LifeInPixelsPage />}
    </div>
  );
};
