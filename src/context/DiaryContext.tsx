import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BUILT_IN_THEMES, createDemoData, DEFAULT_PREFERENCES } from '../data/constants';
import {
  bulkPutInStore,
  clearAllStores,
  deleteFromStore,
  loadAllDiaryStores,
  putInStore,
} from '../db/indexedDb';
import type {
  AffirmationItem,
  DailyWin,
  FutureLetter,
  GoalItem,
  GratitudeEntry,
  Habit,
  JournalEntry,
  LittleGoal,
  LittleThing,
  MemoryItem,
  MoodLog,
  PageRoute,
  RecapReflection,
  ScrapbookPage,
  ThemePalette,
  UserPreferences,
} from '../types/diary';
import { calculateGentleStreak, generateId, getTodayDateStr } from '../utils/dateUtils';

const PREFS_STORAGE_KEY = 'dear_diary_preferences_v1';

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'error';
}

export interface ConfirmState {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
}

interface DiaryContextValue {
  isLoading: boolean;
  activePage: PageRoute;
  setActivePage: (page: PageRoute) => void;
  selectedEntryId: string | null;
  setSelectedEntryId: (id: string | null) => void;
  draftDateOverride: string | null;
  setDraftDateOverride: (date: string | null) => void;
  openEntryById: (id: string) => void;
  startNewEntryForDate: (date?: string) => void;

  preferences: UserPreferences;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  activeTheme: ThemePalette;
  allThemes: ThemePalette[];
  saveCustomTheme: (theme: ThemePalette) => void;
  deleteCustomTheme: (id: string) => void;

  // Data collections
  entries: JournalEntry[];
  moodLogs: MoodLog[];
  gratitudes: GratitudeEntry[];
  memories: MemoryItem[];
  habits: Habit[];
  goals: GoalItem[];
  affirmations: AffirmationItem[];
  wins: DailyWin[];
  letters: FutureLetter[];
  scrapbooks: ScrapbookPage[];
  recapReflections: RecapReflection[];
  littleThings: LittleThing[];
  littleGoals: LittleGoal[];
  journalingStreak: number;

  // CRUD actions
  saveEntry: (entry: JournalEntry) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  saveMoodLog: (log: MoodLog) => Promise<void>;
  deleteMoodLog: (id: string) => Promise<void>;
  saveGratitude: (item: GratitudeEntry) => Promise<void>;
  deleteGratitude: (id: string) => Promise<void>;
  saveMemory: (item: MemoryItem) => Promise<void>;
  deleteMemory: (id: string) => Promise<void>;
  saveHabit: (item: Habit) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabitDate: (habitId: string, dateStr: string) => Promise<void>;
  saveGoal: (item: GoalItem) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  saveAffirmation: (item: AffirmationItem) => Promise<void>;
  deleteAffirmation: (id: string) => Promise<void>;
  saveWin: (item: DailyWin) => Promise<void>;
  deleteWin: (id: string) => Promise<void>;
  saveLetter: (item: FutureLetter) => Promise<void>;
  deleteLetter: (id: string) => Promise<void>;
  saveScrapbook: (item: ScrapbookPage) => Promise<void>;
  deleteScrapbook: (id: string) => Promise<void>;
  saveRecapReflection: (item: RecapReflection) => Promise<void>;
  saveLittleThing: (item: LittleThing) => Promise<void>;
  deleteLittleThing: (id: string) => Promise<void>;
  saveLittleGoal: (item: LittleGoal) => Promise<void>;
  deleteLittleGoal: (id: string) => Promise<void>;

  // Demo & Backup
  loadDemoScrapbook: () => Promise<void>;
  clearAllUserData: () => Promise<void>;
  importFullBackup: (parsed: { preferences?: Partial<UserPreferences>; data?: Record<string, unknown> }) => Promise<void>;

  // UI helpers
  toasts: ToastItem[];
  showToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
  confirmState: ConfirmState | null;
  requestConfirm: (cfg: ConfirmState) => void;
  closeConfirm: () => void;
}

const DiaryContext = createContext<DiaryContextValue | null>(null);

function loadStoredPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PREFERENCES, ...parsed };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export const DiaryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [activePage, setActivePage] = useState<PageRoute>('home');
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [draftDateOverride, setDraftDateOverride] = useState<string | null>(null);

  const [preferences, setPreferences] = useState<UserPreferences>(loadStoredPreferences);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);
  const [gratitudes, setGratitudes] = useState<GratitudeEntry[]>([]);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [affirmations, setAffirmations] = useState<AffirmationItem[]>([]);
  const [wins, setWins] = useState<DailyWin[]>([]);
  const [letters, setLetters] = useState<FutureLetter[]>([]);
  const [scrapbooks, setScrapbooks] = useState<ScrapbookPage[]>([]);
  const [recapReflections, setRecapReflections] = useState<RecapReflection[]>([]);
  const [littleThings, setLittleThings] = useState<LittleThing[]>([]);
  const [littleGoals, setLittleGoals] = useState<LittleGoal[]>([]);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const requestConfirm = useCallback((cfg: ConfirmState) => {
    setConfirmState(cfg);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmState(null);
  }, []);

  // Load IndexedDB on mount
  useEffect(() => {
    let active = true;
    loadAllDiaryStores()
      .then((stores) => {
        if (!active) return;
        setEntries(stores.entries.sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt)));
        setMoodLogs(stores.moodLogs.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)));
        setGratitudes(stores.gratitudes.sort((a, b) => b.date.localeCompare(a.date)));
        setMemories(stores.memories.sort((a, b) => b.date.localeCompare(a.date)));
        setHabits(stores.habits);
        setGoals(stores.goals);
        setAffirmations(stores.affirmations);
        setWins(stores.wins.sort((a, b) => b.date.localeCompare(a.date)));
        setLetters(stores.letters.sort((a, b) => b.writtenDate.localeCompare(a.writtenDate)));
        setScrapbooks(stores.scrapbooks.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
        setRecapReflections(stores.recapReflections);
        setLittleThings(stores.littleThings.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        setLittleGoals(stores.littleGoals);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const allThemes = useMemo(
    () => [...BUILT_IN_THEMES, ...(preferences.customThemes || [])],
    [preferences.customThemes]
  );

  const activeTheme = useMemo(
    () => allThemes.find((t) => t.id === preferences.themeId) || BUILT_IN_THEMES[0],
    [allThemes, preferences.themeId]
  );

  // Persist preferences & apply CSS custom properties
  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // ignore storage quota errors
    }

    const palette = preferences.darkMode ? activeTheme.dark : activeTheme.light;
    const root = document.documentElement;
    root.style.setProperty('--bg-page', preferences.customBackgroundColor || palette.bgPage);
    root.style.setProperty('--bg-card', preferences.customPageColor || palette.bgCard);
    root.style.setProperty('--bg-card-alt', palette.bgCardAlt);
    root.style.setProperty('--bg-sidebar', palette.bgSidebar);
    root.style.setProperty('--accent', palette.accent);
    root.style.setProperty('--accent-hover', palette.accentHover);
    root.style.setProperty('--accent-soft', palette.accentSoft);
    root.style.setProperty('--secondary', palette.secondary);
    root.style.setProperty('--text-main', palette.textMain);
    root.style.setProperty('--text-muted', palette.textMuted);
    root.style.setProperty('--border-color', palette.border);
    root.style.setProperty('--paper-line', palette.paperLine);

    const bodyFontMap: Record<UserPreferences['bodyFont'], string> = {
      Quicksand: "'Quicksand', system-ui, sans-serif",
      Nunito: "'Nunito', system-ui, sans-serif",
      Lora: "'Lora', Georgia, serif",
      'Playfair Display': "'Playfair Display', Georgia, serif",
    };
    const handFontMap: Record<UserPreferences['handwrittenFont'], string> = {
      Caveat: "'Caveat', cursive",
      'Dancing Script': "'Dancing Script', cursive",
      'Patrick Hand': "'Patrick Hand', cursive",
      'Homemade Apple': "'Homemade Apple', cursive",
    };
    const radiusMap: Record<UserPreferences['cardStyle'], string> = {
      scrapbook: '20px',
      soft: '26px',
      polaroid: '10px',
      minimal: '12px',
    };

    root.style.setProperty('--font-body', bodyFontMap[preferences.bodyFont]);
    root.style.setProperty('--font-hand', handFontMap[preferences.handwrittenFont]);
    root.style.setProperty('--font-size-base', `${preferences.fontSize}px`);
    root.style.setProperty('--card-radius', radiusMap[preferences.cardStyle]);
    root.dataset.themeMode = preferences.darkMode ? 'dark' : 'light';
  }, [preferences, activeTheme]);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  const saveCustomTheme = useCallback((theme: ThemePalette) => {
    setPreferences((prev) => {
      const existing = prev.customThemes.filter((t) => t.id !== theme.id);
      return {
        ...prev,
        customThemes: [...existing, { ...theme, isCustom: true }],
        themeId: theme.id,
      };
    });
    showToast(`Saved & applied "${theme.name}" theme!`);
  }, [showToast]);

  const deleteCustomTheme = useCallback((id: string) => {
    setPreferences((prev) => ({
      ...prev,
      customThemes: prev.customThemes.filter((t) => t.id !== id),
      themeId: prev.themeId === id ? 'pink-princess' : prev.themeId,
    }));
  }, []);

  const openEntryById = useCallback((id: string) => {
    setDraftDateOverride(null);
    setSelectedEntryId(id);
    setActivePage('diary');
  }, []);

  const startNewEntryForDate = useCallback((date?: string) => {
    setSelectedEntryId(null);
    setDraftDateOverride(date || getTodayDateStr());
    setActivePage('diary');
  }, []);

  const journalingStreak = useMemo(
    () => calculateGentleStreak(entries.map((e) => e.date)),
    [entries]
  );

  // CRUD implementations
  const saveEntry = useCallback(async (entry: JournalEntry) => {
    await putInStore('entries', entry);
    setEntries((prev) => {
      const next = [entry, ...prev.filter((e) => e.id !== entry.id)];
      return next.sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));
    });
  }, []);

  const deleteEntry = useCallback(async (id: string) => {
    await deleteFromStore('entries', id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
    if (selectedEntryId === id) setSelectedEntryId(null);
    showToast('Entry removed gently.', 'info');
  }, [selectedEntryId, showToast]);

  const saveMoodLog = useCallback(async (log: MoodLog) => {
    await putInStore('moodLogs', log);
    setMoodLogs((prev) => {
      const next = [log, ...prev.filter((m) => m.id !== log.id)];
      return next.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
    });
  }, []);

  const deleteMoodLog = useCallback(async (id: string) => {
    await deleteFromStore('moodLogs', id);
    setMoodLogs((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const saveGratitude = useCallback(async (item: GratitudeEntry) => {
    await putInStore('gratitudes', item);
    setGratitudes((prev) => {
      const next = [item, ...prev.filter((g) => g.id !== item.id)];
      return next.sort((a, b) => b.date.localeCompare(a.date));
    });
  }, []);

  const deleteGratitude = useCallback(async (id: string) => {
    await deleteFromStore('gratitudes', id);
    setGratitudes((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const saveMemory = useCallback(async (item: MemoryItem) => {
    await putInStore('memories', item);
    setMemories((prev) => {
      const next = [item, ...prev.filter((m) => m.id !== item.id)];
      return next.sort((a, b) => b.date.localeCompare(a.date));
    });
  }, []);

  const deleteMemory = useCallback(async (id: string) => {
    await deleteFromStore('memories', id);
    setMemories((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const saveHabit = useCallback(async (item: Habit) => {
    await putInStore('habits', item);
    setHabits((prev) => {
      const exists = prev.some((h) => h.id === item.id);
      return exists ? prev.map((h) => (h.id === item.id ? item : h)) : [...prev, item];
    });
  }, []);

  const deleteHabit = useCallback(async (id: string) => {
    await deleteFromStore('habits', id);
    setHabits((prev) => prev.filter((h) => h.id !== id));
  }, []);

  const toggleHabitDate = useCallback(async (habitId: string, dateStr: string) => {
    const target = habits.find((h) => h.id === habitId);
    if (!target) return;
    const has = target.completedDates.includes(dateStr);
    const updated: Habit = {
      ...target,
      completedDates: has
        ? target.completedDates.filter((d) => d !== dateStr)
        : [...target.completedDates, dateStr],
    };
    await saveHabit(updated);
  }, [habits, saveHabit]);

  const saveGoal = useCallback(async (item: GoalItem) => {
    await putInStore('goals', item);
    setGoals((prev) => {
      const exists = prev.some((g) => g.id === item.id);
      return exists ? prev.map((g) => (g.id === item.id ? item : g)) : [item, ...prev];
    });
  }, []);

  const deleteGoal = useCallback(async (id: string) => {
    await deleteFromStore('goals', id);
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const saveAffirmation = useCallback(async (item: AffirmationItem) => {
    await putInStore('affirmations', item);
    setAffirmations((prev) => {
      const exists = prev.some((a) => a.id === item.id);
      return exists ? prev.map((a) => (a.id === item.id ? item : a)) : [item, ...prev];
    });
  }, []);

  const deleteAffirmation = useCallback(async (id: string) => {
    await deleteFromStore('affirmations', id);
    setAffirmations((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const saveWin = useCallback(async (item: DailyWin) => {
    await putInStore('wins', item);
    setWins((prev) => [item, ...prev.filter((w) => w.id !== item.id)]);
  }, []);

  const deleteWin = useCallback(async (id: string) => {
    await deleteFromStore('wins', id);
    setWins((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const saveLetter = useCallback(async (item: FutureLetter) => {
    await putInStore('letters', item);
    setLetters((prev) => {
      const exists = prev.some((l) => l.id === item.id);
      return exists ? prev.map((l) => (l.id === item.id ? item : l)) : [item, ...prev];
    });
  }, []);

  const deleteLetter = useCallback(async (id: string) => {
    await deleteFromStore('letters', id);
    setLetters((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const saveScrapbook = useCallback(async (item: ScrapbookPage) => {
    await putInStore('scrapbooks', item);
    setScrapbooks((prev) => {
      const next = [item, ...prev.filter((s) => s.id !== item.id)];
      return next.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    });
  }, []);

  const deleteScrapbook = useCallback(async (id: string) => {
    await deleteFromStore('scrapbooks', id);
    setScrapbooks((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const saveRecapReflection = useCallback(async (item: RecapReflection) => {
    await putInStore('recapReflections', item);
    setRecapReflections((prev) => [item, ...prev.filter((r) => r.id !== item.id)]);
  }, []);

  const saveLittleThing = useCallback(async (item: LittleThing) => {
    await putInStore('littleThings', item);
    setLittleThings((prev) => [item, ...prev.filter((t) => t.id !== item.id)]);
  }, []);

  const deleteLittleThing = useCallback(async (id: string) => {
    await deleteFromStore('littleThings', id);
    setLittleThings((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const saveLittleGoal = useCallback(async (item: LittleGoal) => {
    await putInStore('littleGoals', item);
    setLittleGoals((prev) => {
      const exists = prev.some((g) => g.id === item.id);
      return exists ? prev.map((g) => (g.id === item.id ? item : g)) : [...prev, item];
    });
  }, []);

  const deleteLittleGoal = useCallback(async (id: string) => {
    await deleteFromStore('littleGoals', id);
    setLittleGoals((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const loadDemoScrapbook = useCallback(async () => {
    const demo = createDemoData(getTodayDateStr());
    await Promise.all([
      bulkPutInStore('entries', demo.entries),
      bulkPutInStore('moodLogs', demo.moodLogs),
      bulkPutInStore('gratitudes', demo.gratitudes),
      bulkPutInStore('memories', demo.memories),
      bulkPutInStore('habits', demo.habits),
      bulkPutInStore('goals', demo.goals),
      bulkPutInStore('affirmations', demo.affirmations),
      bulkPutInStore('wins', demo.wins),
      bulkPutInStore('letters', demo.letters),
      bulkPutInStore('littleThings', demo.littleThings),
      bulkPutInStore('littleGoals', demo.littleGoals),
      bulkPutInStore('scrapbooks', demo.scrapbooks),
    ]);
    const fresh = await loadAllDiaryStores();
    setEntries(fresh.entries.sort((a, b) => b.date.localeCompare(a.date)));
    setMoodLogs(fresh.moodLogs.sort((a, b) => b.date.localeCompare(a.date)));
    setGratitudes(fresh.gratitudes.sort((a, b) => b.date.localeCompare(a.date)));
    setMemories(fresh.memories.sort((a, b) => b.date.localeCompare(a.date)));
    setHabits(fresh.habits);
    setGoals(fresh.goals);
    setAffirmations(fresh.affirmations);
    setWins(fresh.wins);
    setLetters(fresh.letters);
    setLittleThings(fresh.littleThings);
    setLittleGoals(fresh.littleGoals);
    setScrapbooks(fresh.scrapbooks);
    showToast('Sample scrapbook loaded! You can edit or clear it anytime ✨');
  }, [showToast]);

  const clearAllUserData = useCallback(async () => {
    await clearAllStores();
    setEntries([]);
    setMoodLogs([]);
    setGratitudes([]);
    setMemories([]);
    setHabits([]);
    setGoals([]);
    setAffirmations([]);
    setWins([]);
    setLetters([]);
    setScrapbooks([]);
    setRecapReflections([]);
    setLittleThings([]);
    setLittleGoals([]);
    setSelectedEntryId(null);
    showToast('All journal data cleared cleanly.', 'info');
  }, [showToast]);

  const importFullBackup = useCallback(
    async (parsed: { preferences?: Partial<UserPreferences>; data?: Record<string, unknown> }) => {
      if (parsed.preferences) {
        setPreferences((prev) => ({ ...prev, ...parsed.preferences }));
      }
      const d = parsed.data || {};
      const asArray = <T,>(k: string): T[] => (Array.isArray(d[k]) ? (d[k] as T[]) : []);

      await clearAllStores();
      await Promise.all([
        bulkPutInStore('entries', asArray<JournalEntry>('entries')),
        bulkPutInStore('moodLogs', asArray<MoodLog>('moodLogs')),
        bulkPutInStore('gratitudes', asArray<GratitudeEntry>('gratitudes')),
        bulkPutInStore('memories', asArray<MemoryItem>('memories')),
        bulkPutInStore('habits', asArray<Habit>('habits')),
        bulkPutInStore('goals', asArray<GoalItem>('goals')),
        bulkPutInStore('affirmations', asArray<AffirmationItem>('affirmations')),
        bulkPutInStore('wins', asArray<DailyWin>('wins')),
        bulkPutInStore('letters', asArray<FutureLetter>('letters')),
        bulkPutInStore('scrapbooks', asArray<ScrapbookPage>('scrapbooks')),
        bulkPutInStore('recapReflections', asArray<RecapReflection>('recapReflections')),
        bulkPutInStore('littleThings', asArray<LittleThing>('littleThings')),
        bulkPutInStore('littleGoals', asArray<LittleGoal>('littleGoals')),
      ]);

      const fresh = await loadAllDiaryStores();
      setEntries(fresh.entries.sort((a, b) => b.date.localeCompare(a.date)));
      setMoodLogs(fresh.moodLogs.sort((a, b) => b.date.localeCompare(a.date)));
      setGratitudes(fresh.gratitudes.sort((a, b) => b.date.localeCompare(a.date)));
      setMemories(fresh.memories.sort((a, b) => b.date.localeCompare(a.date)));
      setHabits(fresh.habits);
      setGoals(fresh.goals);
      setAffirmations(fresh.affirmations);
      setWins(fresh.wins);
      setLetters(fresh.letters);
      setScrapbooks(fresh.scrapbooks);
      setRecapReflections(fresh.recapReflections);
      setLittleThings(fresh.littleThings);
      setLittleGoals(fresh.littleGoals);
      showToast('Backup restored successfully! 💌');
    },
    [showToast]
  );

  return (
    <DiaryContext.Provider
      value={{
        isLoading,
        activePage,
        setActivePage,
        selectedEntryId,
        setSelectedEntryId,
        draftDateOverride,
        setDraftDateOverride,
        openEntryById,
        startNewEntryForDate,
        preferences,
        updatePreferences,
        activeTheme,
        allThemes,
        saveCustomTheme,
        deleteCustomTheme,
        entries,
        moodLogs,
        gratitudes,
        memories,
        habits,
        goals,
        affirmations,
        wins,
        letters,
        scrapbooks,
        recapReflections,
        littleThings,
        littleGoals,
        journalingStreak,
        saveEntry,
        deleteEntry,
        saveMoodLog,
        deleteMoodLog,
        saveGratitude,
        deleteGratitude,
        saveMemory,
        deleteMemory,
        saveHabit,
        deleteHabit,
        toggleHabitDate,
        saveGoal,
        deleteGoal,
        saveAffirmation,
        deleteAffirmation,
        saveWin,
        deleteWin,
        saveLetter,
        deleteLetter,
        saveScrapbook,
        deleteScrapbook,
        saveRecapReflection,
        saveLittleThing,
        deleteLittleThing,
        saveLittleGoal,
        deleteLittleGoal,
        loadDemoScrapbook,
        clearAllUserData,
        importFullBackup,
        toasts,
        showToast,
        confirmState,
        requestConfirm,
        closeConfirm,
      }}
    >
      {children}
    </DiaryContext.Provider>
  );
};

export function useDiary() {
  const ctx = useContext(DiaryContext);
  if (!ctx) throw new Error('useDiary must be used inside DiaryProvider');
  return ctx;
}
