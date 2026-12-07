import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { BUILT_IN_THEMES, createDemoData, DEFAULT_PREFERENCES } from '../data/constants';
import {
  ALL_STORES,
  bulkPutInStore,
  clearAllStores,
  deleteFromStore,
  loadAllDiaryStores,
  putInStore,
  type StoreName,
} from '../db/indexedDb';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  bulkMigrateLocalRecordsToCloud,
  deleteCloudRecord,
  deleteOwnSupabaseAccount,
  fetchAllCloudRecords,
  fetchUserProfile,
  upsertCloudRecord,
  upsertUserProfile,
} from '../lib/cloudSync';
import type {
  AffirmationItem,
  AuthProfile,
  BrainDumpItem,
  CreateTab,
  CustomJournalPage,
  DailyWin,
  DayPicture,
  DiaryTab,
  DreamItem,
  FutureLetter,
  GoalItem,
  GratitudeEntry,
  Habit,
  JournalEntry,
  LittleGoal,
  LittleThing,
  MemoriesTab,
  MemoryAlbum,
  MemoryItem,
  MonthlyChapter,
  MoodLog,
  MySpaceTab,
  OpenWhenLetter,
  PageRoute,
  RecapReflection,
  ScrapbookPage,
  SoundtrackItem,
  ThemePalette,
  TimeCapsule,
  UserPreferences,
  VisionBoard,
  VoiceDiaryEntry,
} from '../types/diary';
import { calculateGentleStreak, generateId, getTodayDateStr } from '../utils/dateUtils';

const PREFS_STORAGE_KEY = 'dear_diary_preferences_v1';
const OFFLINE_MODE_KEY = 'dear_diary_offline_mode_v1';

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
  // Auth & Cloud State
  supabaseReady: boolean;
  authUser: User | null;
  authProfile: AuthProfile | null;
  offlineMode: boolean;
  enterOfflineMode: () => void;
  exitOfflineMode: () => void;
  isPasswordRecovery: boolean;
  clearPasswordRecovery: () => void;
  showOnboarding: boolean;
  completeOnboarding: (patch: Partial<UserPreferences> & { favoriteColor?: string; displayName?: string }) => Promise<void>;
  pendingLocalCount: number;
  migrateLocalDataToCloud: () => Promise<void>;
  dismissLocalMigration: () => void;
  signUpWithEmail: (fullName: string, email: string, password: string) => Promise<{ error: string | null; needsVerification: boolean }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updateUserPassword: (newPassword: string) => Promise<{ error: string | null }>;
  resendVerificationEmail: (email: string) => Promise<{ error: string | null }>;
  signOutUser: () => Promise<void>;
  deleteOwnAccount: () => Promise<{ error: string | null }>;

  // Navigation (5-item simplified architecture + sub-tabs)
  activePage: PageRoute;
  setActivePage: (page: PageRoute) => void;
  diaryTab: DiaryTab;
  setDiaryTab: (tab: DiaryTab) => void;
  memoriesTab: MemoriesTab;
  setMemoriesTab: (tab: MemoriesTab) => void;
  mySpaceTab: MySpaceTab;
  setMySpaceTab: (tab: MySpaceTab) => void;
  createTab: CreateTab;
  setCreateTab: (tab: CreateTab) => void;

  selectedEntryId: string | null;
  setSelectedEntryId: (id: string | null) => void;
  draftDateOverride: string | null;
  setDraftDateOverride: (date: string | null) => void;
  openEntryById: (id: string) => void;
  startNewEntryForDate: (date?: string) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  preferences: UserPreferences;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  activeTheme: ThemePalette;
  allThemes: ThemePalette[];
  saveCustomTheme: (theme: ThemePalette) => void;
  deleteCustomTheme: (id: string) => void;

  // Data collections
  entries: JournalEntry[];
  voiceEntries: VoiceDiaryEntry[];
  brainDumps: BrainDumpItem[];
  moodLogs: MoodLog[];
  gratitudes: GratitudeEntry[];
  memories: MemoryItem[];
  memoryAlbums: MemoryAlbum[];
  soundtracks: SoundtrackItem[];
  habits: Habit[];
  goals: GoalItem[];
  dreamItems: DreamItem[];
  affirmations: AffirmationItem[];
  wins: DailyWin[];
  letters: FutureLetter[];
  openWhenLetters: OpenWhenLetter[];
  timeCapsules: TimeCapsule[];
  dayPictures: DayPicture[];
  monthlyChapters: MonthlyChapter[];
  scrapbooks: ScrapbookPage[];
  visionBoards: VisionBoard[];
  customPages: CustomJournalPage[];
  recapReflections: RecapReflection[];
  littleThings: LittleThing[];
  littleGoals: LittleGoal[];
  journalingStreak: number;
  readyUnlockCount: number;

  // CRUD actions
  saveEntry: (entry: JournalEntry) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  saveVoiceEntry: (item: VoiceDiaryEntry) => Promise<void>;
  deleteVoiceEntry: (id: string) => Promise<void>;
  saveBrainDump: (item: BrainDumpItem) => Promise<void>;
  deleteBrainDump: (id: string) => Promise<void>;
  saveMoodLog: (log: MoodLog) => Promise<void>;
  deleteMoodLog: (id: string) => Promise<void>;
  saveGratitude: (item: GratitudeEntry) => Promise<void>;
  deleteGratitude: (id: string) => Promise<void>;
  saveMemory: (item: MemoryItem) => Promise<void>;
  deleteMemory: (id: string) => Promise<void>;
  saveMemoryAlbum: (item: MemoryAlbum) => Promise<void>;
  deleteMemoryAlbum: (id: string) => Promise<void>;
  saveSoundtrack: (item: SoundtrackItem) => Promise<void>;
  deleteSoundtrack: (id: string) => Promise<void>;
  saveHabit: (item: Habit) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabitDate: (habitId: string, dateStr: string) => Promise<void>;
  saveGoal: (item: GoalItem) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  saveDreamItem: (item: DreamItem) => Promise<void>;
  deleteDreamItem: (id: string) => Promise<void>;
  saveAffirmation: (item: AffirmationItem) => Promise<void>;
  deleteAffirmation: (id: string) => Promise<void>;
  saveWin: (item: DailyWin) => Promise<void>;
  deleteWin: (id: string) => Promise<void>;
  saveLetter: (item: FutureLetter) => Promise<void>;
  deleteLetter: (id: string) => Promise<void>;
  saveOpenWhenLetter: (item: OpenWhenLetter) => Promise<void>;
  deleteOpenWhenLetter: (id: string) => Promise<void>;
  saveTimeCapsule: (item: TimeCapsule) => Promise<void>;
  deleteTimeCapsule: (id: string) => Promise<void>;
  saveDayPicture: (item: DayPicture) => Promise<void>;
  deleteDayPicture: (id: string) => Promise<void>;
  saveMonthlyChapter: (item: MonthlyChapter) => Promise<void>;
  deleteMonthlyChapter: (id: string) => Promise<void>;
  saveScrapbook: (item: ScrapbookPage) => Promise<void>;
  deleteScrapbook: (id: string) => Promise<void>;
  saveVisionBoard: (item: VisionBoard) => Promise<void>;
  deleteVisionBoard: (id: string) => Promise<void>;
  saveCustomPage: (item: CustomJournalPage) => Promise<void>;
  deleteCustomPage: (id: string) => Promise<void>;
  saveRecapReflection: (item: RecapReflection) => Promise<void>;
  saveLittleThing: (item: LittleThing) => Promise<void>;
  deleteLittleThing: (id: string) => Promise<void>;
  saveLittleGoal: (item: LittleGoal) => Promise<void>;
  deleteLittleGoal: (id: string) => Promise<void>;

  // Demo & Backup
  loadDemoScrapbook: () => Promise<void>;
  clearAllUserData: () => Promise<void>;
  importFullBackup: (
    parsed: { preferences?: Partial<UserPreferences>; data?: Record<string, unknown> },
    mode?: 'replace' | 'merge'
  ) => Promise<void>;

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
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export const DiaryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authProfile, setAuthProfile] = useState<AuthProfile | null>(null);
  const [offlineMode, setOfflineMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(OFFLINE_MODE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [pendingLocalCount, setPendingLocalCount] = useState(0);

  // Simplified 5-route Navigation + Hub Sub-tabs
  const [activePage, setActivePage] = useState<PageRoute>('home');
  const [diaryTab, setDiaryTab] = useState<DiaryTab>('daily');
  const [memoriesTab, setMemoriesTab] = useState<MemoriesTab>('museum');
  const [mySpaceTab, setMySpaceTab] = useState<MySpaceTab>('dreams');
  const [createTab, setCreateTab] = useState<CreateTab>('scrapbook');

  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [draftDateOverride, setDraftDateOverride] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const [preferences, setPreferences] = useState<UserPreferences>(loadStoredPreferences);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [voiceEntries, setVoiceEntries] = useState<VoiceDiaryEntry[]>([]);
  const [brainDumps, setBrainDumps] = useState<BrainDumpItem[]>([]);
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);
  const [gratitudes, setGratitudes] = useState<GratitudeEntry[]>([]);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [memoryAlbums, setMemoryAlbums] = useState<MemoryAlbum[]>([]);
  const [soundtracks, setSoundtracks] = useState<SoundtrackItem[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [dreamItems, setDreamItems] = useState<DreamItem[]>([]);
  const [affirmations, setAffirmations] = useState<AffirmationItem[]>([]);
  const [wins, setWins] = useState<DailyWin[]>([]);
  const [letters, setLetters] = useState<FutureLetter[]>([]);
  const [openWhenLetters, setOpenWhenLetters] = useState<OpenWhenLetter[]>([]);
  const [timeCapsules, setTimeCapsules] = useState<TimeCapsule[]>([]);
  const [dayPictures, setDayPictures] = useState<DayPicture[]>([]);
  const [monthlyChapters, setMonthlyChapters] = useState<MonthlyChapter[]>([]);
  const [scrapbooks, setScrapbooks] = useState<ScrapbookPage[]>([]);
  const [visionBoards, setVisionBoards] = useState<VisionBoard[]>([]);
  const [customPages, setCustomPages] = useState<CustomJournalPage[]>([]);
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
    }, 3400);
  }, []);

  const requestConfirm = useCallback((cfg: ConfirmState) => setConfirmState(cfg), []);
  const closeConfirm = useCallback(() => setConfirmState(null), []);

  const applyLoadedStores = useCallback((stores: Awaited<ReturnType<typeof loadAllDiaryStores>>) => {
    setEntries([...stores.entries].sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt)));
    setVoiceEntries([...stores.voiceEntries].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)));
    setBrainDumps([...stores.brainDumps].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    setMoodLogs([...stores.moodLogs].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)));
    setGratitudes([...stores.gratitudes].sort((a, b) => b.date.localeCompare(a.date)));
    setMemories([...stores.memories].sort((a, b) => b.date.localeCompare(a.date)));
    setMemoryAlbums([...stores.memoryAlbums].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    setSoundtracks([...stores.soundtracks].sort((a, b) => b.date.localeCompare(a.date)));
    setHabits(stores.habits);
    setGoals(stores.goals);
    setDreamItems(stores.dreamItems);
    setAffirmations(stores.affirmations);
    setWins([...stores.wins].sort((a, b) => b.date.localeCompare(a.date)));
    setLetters([...stores.letters].sort((a, b) => b.writtenDate.localeCompare(a.writtenDate)));
    setOpenWhenLetters([...stores.openWhenLetters].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
    setTimeCapsules([...stores.timeCapsules].sort((a, b) => b.creationDate.localeCompare(a.creationDate)));
    setDayPictures(stores.dayPictures);
    setMonthlyChapters(stores.monthlyChapters);
    setScrapbooks([...stores.scrapbooks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
    setVisionBoards([...stores.visionBoards].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
    setCustomPages([...stores.customPages].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    setRecapReflections(stores.recapReflections);
    setLittleThings([...stores.littleThings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    setLittleGoals(stores.littleGoals);
  }, []);

  // Hydrate authenticated user data from Supabase & detect unmigrated local IndexedDB data
  const hydrateAuthenticatedUser = useCallback(
    async (user: User) => {
      const [{ profile, preferences: cloudPrefs }, cloudRecords, localStores] = await Promise.all([
        fetchUserProfile(user.id),
        fetchAllCloudRecords(user.id),
        loadAllDiaryStores(),
      ]);

      if (profile) {
        setAuthProfile(profile);
        setShowOnboarding(!profile.onboardingCompleted);
        setPreferences((prev) => ({
          ...prev,
          ...(cloudPrefs || {}),
          userName: profile.displayName || prev.userName,
          avatarUrl: profile.avatarUrl || prev.avatarUrl,
          favoriteColor: profile.favoriteColor || prev.favoriteColor,
        }));
      } else {
        setAuthProfile({
          id: user.id,
          email: user.email || '',
          displayName: (user.user_metadata?.full_name as string) || user.email?.split('@')[0] || 'Bestie',
          avatarUrl: '',
          favoriteColor: '#D96B8A',
          onboardingCompleted: false,
          createdAt: user.created_at,
        });
        setShowOnboarding(true);
      }

      // Check for pre-existing local-only records (no userId or belonging to local device)
      const localItemsCount = ALL_STORES.reduce((sum, store) => {
        const arr = (localStores[store] as { userId?: string }[]) || [];
        return sum + arr.filter((item) => !item.userId).length;
      }, 0);
      setPendingLocalCount(localItemsCount);

      // Merge cloud records into state (and cache in IndexedDB tagged with userId)
      const cloudEntries = (cloudRecords.entries as JournalEntry[]) || [];
      const cloudVoices = (cloudRecords.voiceEntries as VoiceDiaryEntry[]) || [];
      const cloudDumps = (cloudRecords.brainDumps as BrainDumpItem[]) || [];
      const cloudMoods = (cloudRecords.moodLogs as MoodLog[]) || [];
      const cloudGratitudes = (cloudRecords.gratitudes as GratitudeEntry[]) || [];
      const cloudMemories = (cloudRecords.memories as MemoryItem[]) || [];
      const cloudAlbums = (cloudRecords.memoryAlbums as MemoryAlbum[]) || [];
      const cloudSoundtracks = (cloudRecords.soundtracks as SoundtrackItem[]) || [];
      const cloudHabits = (cloudRecords.habits as Habit[]) || [];
      const cloudGoals = (cloudRecords.goals as GoalItem[]) || [];
      const cloudDreams = (cloudRecords.dreamItems as DreamItem[]) || [];
      const cloudAffirmations = (cloudRecords.affirmations as AffirmationItem[]) || [];
      const cloudWins = (cloudRecords.wins as DailyWin[]) || [];
      const cloudLetters = (cloudRecords.letters as FutureLetter[]) || [];
      const cloudOpenWhen = (cloudRecords.openWhenLetters as OpenWhenLetter[]) || [];
      const cloudCapsules = (cloudRecords.timeCapsules as TimeCapsule[]) || [];
      const cloudDayPics = (cloudRecords.dayPictures as DayPicture[]) || [];
      const cloudChapters = (cloudRecords.monthlyChapters as MonthlyChapter[]) || [];
      const cloudScrapbooks = (cloudRecords.scrapbooks as ScrapbookPage[]) || [];
      const cloudVisionBoards = (cloudRecords.visionBoards as VisionBoard[]) || [];
      const cloudCustomPages = (cloudRecords.customPages as CustomJournalPage[]) || [];
      const cloudReflections = (cloudRecords.recapReflections as RecapReflection[]) || [];
      const cloudLittleThings = (cloudRecords.littleThings as LittleThing[]) || [];
      const cloudLittleGoals = (cloudRecords.littleGoals as LittleGoal[]) || [];

      const merged = {
        entries: cloudEntries.length > 0 ? cloudEntries : localStores.entries.filter((i) => i.userId === user.id),
        voiceEntries: cloudVoices.length > 0 ? cloudVoices : localStores.voiceEntries.filter((i) => i.userId === user.id),
        brainDumps: cloudDumps.length > 0 ? cloudDumps : localStores.brainDumps.filter((i) => i.userId === user.id),
        moodLogs: cloudMoods.length > 0 ? cloudMoods : localStores.moodLogs.filter((i) => i.userId === user.id),
        gratitudes: cloudGratitudes.length > 0 ? cloudGratitudes : localStores.gratitudes.filter((i) => i.userId === user.id),
        memories: cloudMemories.length > 0 ? cloudMemories : localStores.memories.filter((i) => i.userId === user.id),
        memoryAlbums: cloudAlbums.length > 0 ? cloudAlbums : localStores.memoryAlbums.filter((i) => i.userId === user.id),
        soundtracks: cloudSoundtracks.length > 0 ? cloudSoundtracks : localStores.soundtracks.filter((i) => i.userId === user.id),
        habits: cloudHabits.length > 0 ? cloudHabits : localStores.habits.filter((i) => i.userId === user.id),
        goals: cloudGoals.length > 0 ? cloudGoals : localStores.goals.filter((i) => i.userId === user.id),
        dreamItems: cloudDreams.length > 0 ? cloudDreams : localStores.dreamItems.filter((i) => i.userId === user.id),
        affirmations: cloudAffirmations.length > 0 ? cloudAffirmations : localStores.affirmations.filter((i) => i.userId === user.id),
        wins: cloudWins.length > 0 ? cloudWins : localStores.wins.filter((i) => i.userId === user.id),
        letters: cloudLetters.length > 0 ? cloudLetters : localStores.letters.filter((i) => i.userId === user.id),
        openWhenLetters: cloudOpenWhen.length > 0 ? cloudOpenWhen : localStores.openWhenLetters.filter((i) => i.userId === user.id),
        timeCapsules: cloudCapsules.length > 0 ? cloudCapsules : localStores.timeCapsules.filter((i) => i.userId === user.id),
        dayPictures: cloudDayPics.length > 0 ? cloudDayPics : localStores.dayPictures.filter((i) => i.userId === user.id),
        monthlyChapters: cloudChapters.length > 0 ? cloudChapters : localStores.monthlyChapters.filter((i) => i.userId === user.id),
        scrapbooks: cloudScrapbooks.length > 0 ? cloudScrapbooks : localStores.scrapbooks.filter((i) => i.userId === user.id),
        visionBoards: cloudVisionBoards.length > 0 ? cloudVisionBoards : localStores.visionBoards.filter((i) => i.userId === user.id),
        customPages: cloudCustomPages.length > 0 ? cloudCustomPages : localStores.customPages.filter((i) => i.userId === user.id),
        recapReflections: cloudReflections.length > 0 ? cloudReflections : localStores.recapReflections.filter((i) => i.userId === user.id),
        littleThings: cloudLittleThings.length > 0 ? cloudLittleThings : localStores.littleThings.filter((i) => i.userId === user.id),
        littleGoals: cloudLittleGoals.length > 0 ? cloudLittleGoals : localStores.littleGoals.filter((i) => i.userId === user.id),
      };

      applyLoadedStores(merged);
    },
    [applyLoadedStores]
  );

  // Initial load: check Supabase session or load local IndexedDB
  useEffect(() => {
    let active = true;

    async function init() {
      try {
        if (supabase) {
          const { data } = await supabase.auth.getSession();
          const sessionUser = data.session?.user || null;
          if (!active) return;
          setAuthUser(sessionUser);
          if (sessionUser) {
            await hydrateAuthenticatedUser(sessionUser);
          } else {
            const localStores = await loadAllDiaryStores();
            if (active) applyLoadedStores(localStores);
          }
        } else {
          const localStores = await loadAllDiaryStores();
          if (active) applyLoadedStores(localStores);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    init();

    if (!supabase) {
      return () => {
        active = false;
      };
    }

    const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }
      const u = session?.user || null;
      setAuthUser(u);
      if (u) {
        setOfflineMode(false);
        localStorage.removeItem(OFFLINE_MODE_KEY);
        await hydrateAuthenticatedUser(u);
      } else {
        setAuthProfile(null);
        setShowOnboarding(false);
        setPendingLocalCount(0);
        const localStores = await loadAllDiaryStores();
        applyLoadedStores(localStores);
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [applyLoadedStores, hydrateAuthenticatedUser]);

  // Global keyboard shortcut Ctrl/Cmd + K for Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const allThemes = useMemo(
    () => [...BUILT_IN_THEMES, ...(preferences.customThemes || [])],
    [preferences.customThemes]
  );

  const activeTheme = useMemo(
    () => allThemes.find((t) => t.id === preferences.themeId) || BUILT_IN_THEMES[0],
    [allThemes, preferences.themeId]
  );

  // Persist preferences & apply CSS variables
  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // ignore quota errors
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

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      setPreferences((prev) => {
        const next = { ...prev, ...patch };
        if (authUser) {
          upsertUserProfile(authUser.id, {
            display_name: next.userName,
            avatar_url: next.avatarUrl,
            favorite_color: next.favoriteColor,
            preferences: next,
          });
        }
        return next;
      });
    },
    [authUser]
  );

  const saveCustomTheme = useCallback(
    (theme: ThemePalette) => {
      setPreferences((prev) => {
        const existing = prev.customThemes.filter((t) => t.id !== theme.id);
        const next = {
          ...prev,
          customThemes: [...existing, { ...theme, isCustom: true }],
          themeId: theme.id,
        };
        if (authUser) {
          upsertUserProfile(authUser.id, { preferences: next });
        }
        return next;
      });
      showToast(`Saved & applied "${theme.name}" theme!`);
    },
    [authUser, showToast]
  );

  const deleteCustomTheme = useCallback((id: string) => {
    setPreferences((prev) => ({
      ...prev,
      customThemes: prev.customThemes.filter((t) => t.id !== id),
      themeId: prev.themeId === id ? 'pink-princess' : prev.themeId,
    }));
  }, []);

  // Auth Actions
  const enterOfflineMode = useCallback(() => {
    setOfflineMode(true);
    localStorage.setItem(OFFLINE_MODE_KEY, 'true');
  }, []);

  const exitOfflineMode = useCallback(() => {
    setOfflineMode(false);
    localStorage.removeItem(OFFLINE_MODE_KEY);
  }, []);

  const clearPasswordRecovery = useCallback(() => setIsPasswordRecovery(false), []);

  const signUpWithEmail = useCallback(async (fullName: string, email: string, password: string) => {
    if (!supabase) return { error: 'Supabase is not configured.', needsVerification: false };
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: fullName.trim() },
      },
    });
    if (error) return { error: error.message, needsVerification: false };
    const needsVerification = Boolean(data.user && !data.session);
    return { error: null, needsVerification };
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    return { error: error ? error.message : null };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    return { error: error ? error.message : null };
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    return { error: error ? error.message : null };
  }, []);

  const updateUserPassword = useCallback(async (newPassword: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (!error) setIsPasswordRecovery(false);
    return { error: error ? error.message : null };
  }, []);

  const resendVerificationEmail = useCallback(async (email: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    return { error: error ? error.message : null };
  }, []);

  const signOutUser = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    setAuthUser(null);
    setAuthProfile(null);
    setActivePage('home');
    showToast('Signed out safely 🌙', 'info');
  }, [showToast]);

  const deleteOwnAccount = useCallback(async () => {
    const res = await deleteOwnSupabaseAccount();
    if (!res.error) {
      await clearAllStores();
      setAuthUser(null);
      setAuthProfile(null);
      showToast('Your account and cloud data have been deleted.', 'info');
    }
    return res;
  }, [showToast]);

  const completeOnboarding = useCallback(
    async (patch: Partial<UserPreferences> & { favoriteColor?: string; displayName?: string }) => {
      const nextPrefs = {
        ...preferences,
        ...patch,
        userName: patch.displayName || patch.userName || preferences.userName,
        favoriteColor: patch.favoriteColor || preferences.favoriteColor,
      };
      setPreferences(nextPrefs);
      if (authUser) {
        await upsertUserProfile(authUser.id, {
          email: authUser.email,
          display_name: nextPrefs.userName,
          favorite_color: nextPrefs.favoriteColor,
          onboarding_completed: true,
          preferences: nextPrefs,
        });
        setAuthProfile((prev) =>
          prev
            ? {
                ...prev,
                displayName: nextPrefs.userName,
                favoriteColor: nextPrefs.favoriteColor,
                onboardingCompleted: true,
              }
            : prev
        );
      }
      setShowOnboarding(false);
      showToast('Welcome to your little corner of the internet 🌸');
    },
    [authUser, preferences, showToast]
  );

  const migrateLocalDataToCloud = useCallback(async () => {
    if (!authUser) return;
    const localStores = await loadAllDiaryStores();
    const unmigrated: Partial<Record<StoreName, ({ id: string; date?: string } & Record<string, unknown>)[]>> = {};

    for (const store of ALL_STORES) {
      const items =
        (localStores[store] as unknown as ({ id: string; userId?: string; date?: string } & Record<string, unknown>)[]) || [];
      const toUpload = items.filter((item) => !item.userId);
      if (toUpload.length > 0) {
        unmigrated[store] = toUpload;
        // Tag them locally with userId so we don't re-prompt
        await bulkPutInStore(
          store,
          toUpload.map((it) => ({ ...it, userId: authUser.id })) as never[]
        );
      }
    }

    const count = await bulkMigrateLocalRecordsToCloud(authUser.id, unmigrated);
    setPendingLocalCount(0);
    await hydrateAuthenticatedUser(authUser);
    showToast(`Imported ${count} local diary items safely into your account 💌`);
  }, [authUser, hydrateAuthenticatedUser, showToast]);

  const dismissLocalMigration = useCallback(() => {
    setPendingLocalCount(0);
  }, []);

  // Navigation Helpers
  const openEntryById = useCallback((id: string) => {
    setDraftDateOverride(null);
    setSelectedEntryId(id);
    setDiaryTab('daily');
    setActivePage('diary');
  }, []);

  const startNewEntryForDate = useCallback((date?: string) => {
    setSelectedEntryId(null);
    setDraftDateOverride(date || getTodayDateStr());
    setDiaryTab('daily');
    setActivePage('diary');
  }, []);

  const journalingStreak = useMemo(
    () => calculateGentleStreak([...entries.map((e) => e.date), ...voiceEntries.map((v) => v.date)]),
    [entries, voiceEntries]
  );

  const readyUnlockCount = useMemo(() => {
    const today = getTodayDateStr();
    const readyLetters = letters.filter((l) => (l.status || 'sealed') === 'sealed' && l.openDate <= today).length;
    const readyCapsules = timeCapsules.filter((c) => c.status === 'sealed' && c.unlockDate <= today).length;
    return readyLetters + readyCapsules;
  }, [letters, timeCapsules]);

  // Generic helper to persist locally & sync to Supabase if authenticated
  const persistItem = useCallback(
    async <T extends { id: string; userId?: string; date?: string }>(
      store: StoreName,
      item: T
    ): Promise<T> => {
      const stamped = authUser ? { ...item, userId: authUser.id } : item;
      await putInStore(store, stamped as never);
      if (authUser) {
        await upsertCloudRecord(authUser.id, store, stamped as T & Record<string, unknown>);
      }
      return stamped;
    },
    [authUser]
  );

  const removeItem = useCallback(
    async (store: StoreName, id: string) => {
      await deleteFromStore(store, id);
      if (authUser) {
        await deleteCloudRecord(authUser.id, store, id);
      }
    },
    [authUser]
  );

  // CRUD implementations
  const saveEntry = useCallback(
    async (entry: JournalEntry) => {
      const saved = await persistItem('entries', entry);
      setEntries((prev) =>
        [saved, ...prev.filter((e) => e.id !== saved.id)].sort(
          (a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt)
        )
      );
    },
    [persistItem]
  );

  const deleteEntry = useCallback(
    async (id: string) => {
      await removeItem('entries', id);
      setEntries((prev) => prev.filter((e) => e.id !== id));
      if (selectedEntryId === id) setSelectedEntryId(null);
      showToast('Entry removed gently.', 'info');
    },
    [removeItem, selectedEntryId, showToast]
  );

  const saveVoiceEntry = useCallback(
    async (item: VoiceDiaryEntry) => {
      const saved = await persistItem('voiceEntries', item);
      setVoiceEntries((prev) =>
        [saved, ...prev.filter((v) => v.id !== saved.id)].sort((a, b) => b.date.localeCompare(a.date))
      );
    },
    [persistItem]
  );

  const deleteVoiceEntry = useCallback(
    async (id: string) => {
      await removeItem('voiceEntries', id);
      setVoiceEntries((prev) => prev.filter((v) => v.id !== id));
    },
    [removeItem]
  );

  const saveBrainDump = useCallback(
    async (item: BrainDumpItem) => {
      const saved = await persistItem('brainDumps', item);
      setBrainDumps((prev) => [saved, ...prev.filter((b) => b.id !== saved.id)]);
    },
    [persistItem]
  );

  const deleteBrainDump = useCallback(
    async (id: string) => {
      await removeItem('brainDumps', id);
      setBrainDumps((prev) => prev.filter((b) => b.id !== id));
    },
    [removeItem]
  );

  const saveMoodLog = useCallback(
    async (log: MoodLog) => {
      const saved = await persistItem('moodLogs', log);
      setMoodLogs((prev) =>
        [saved, ...prev.filter((m) => m.id !== saved.id)].sort(
          (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
        )
      );
    },
    [persistItem]
  );

  const deleteMoodLog = useCallback(
    async (id: string) => {
      await removeItem('moodLogs', id);
      setMoodLogs((prev) => prev.filter((m) => m.id !== id));
    },
    [removeItem]
  );

  const saveGratitude = useCallback(
    async (item: GratitudeEntry) => {
      const saved = await persistItem('gratitudes', item);
      setGratitudes((prev) =>
        [saved, ...prev.filter((g) => g.id !== saved.id)].sort((a, b) => b.date.localeCompare(a.date))
      );
    },
    [persistItem]
  );

  const deleteGratitude = useCallback(
    async (id: string) => {
      await removeItem('gratitudes', id);
      setGratitudes((prev) => prev.filter((g) => g.id !== id));
    },
    [removeItem]
  );

  const saveMemory = useCallback(
    async (item: MemoryItem) => {
      const saved = await persistItem('memories', item);
      setMemories((prev) =>
        [saved, ...prev.filter((m) => m.id !== saved.id)].sort((a, b) => b.date.localeCompare(a.date))
      );
    },
    [persistItem]
  );

  const deleteMemory = useCallback(
    async (id: string) => {
      await removeItem('memories', id);
      setMemories((prev) => prev.filter((m) => m.id !== id));
    },
    [removeItem]
  );

  const saveHabit = useCallback(
    async (item: Habit) => {
      const saved = await persistItem('habits', item);
      setHabits((prev) => {
        const exists = prev.some((h) => h.id === saved.id);
        return exists ? prev.map((h) => (h.id === saved.id ? saved : h)) : [...prev, saved];
      });
    },
    [persistItem]
  );

  const deleteHabit = useCallback(
    async (id: string) => {
      await removeItem('habits', id);
      setHabits((prev) => prev.filter((h) => h.id !== id));
    },
    [removeItem]
  );

  const toggleHabitDate = useCallback(
    async (habitId: string, dateStr: string) => {
      const target = habits.find((h) => h.id === habitId);
      if (!target) return;
      const has = target.completedDates.includes(dateStr);
      await saveHabit({
        ...target,
        completedDates: has
          ? target.completedDates.filter((d) => d !== dateStr)
          : [...target.completedDates, dateStr],
      });
    },
    [habits, saveHabit]
  );

  const saveGoal = useCallback(
    async (item: GoalItem) => {
      const saved = await persistItem('goals', item);
      setGoals((prev) => {
        const exists = prev.some((g) => g.id === saved.id);
        return exists ? prev.map((g) => (g.id === saved.id ? saved : g)) : [saved, ...prev];
      });
    },
    [persistItem]
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      await removeItem('goals', id);
      setGoals((prev) => prev.filter((g) => g.id !== id));
    },
    [removeItem]
  );

  const saveAffirmation = useCallback(
    async (item: AffirmationItem) => {
      const saved = await persistItem('affirmations', item);
      setAffirmations((prev) => {
        const exists = prev.some((a) => a.id === saved.id);
        return exists ? prev.map((a) => (a.id === saved.id ? saved : a)) : [saved, ...prev];
      });
    },
    [persistItem]
  );

  const deleteAffirmation = useCallback(
    async (id: string) => {
      await removeItem('affirmations', id);
      setAffirmations((prev) => prev.filter((a) => a.id !== id));
    },
    [removeItem]
  );

  const saveWin = useCallback(
    async (item: DailyWin) => {
      const saved = await persistItem('wins', item);
      setWins((prev) => [saved, ...prev.filter((w) => w.id !== saved.id)]);
    },
    [persistItem]
  );

  const deleteWin = useCallback(
    async (id: string) => {
      await removeItem('wins', id);
      setWins((prev) => prev.filter((w) => w.id !== id));
    },
    [removeItem]
  );

  const saveLetter = useCallback(
    async (item: FutureLetter) => {
      const saved = await persistItem('letters', item);
      setLetters((prev) => {
        const exists = prev.some((l) => l.id === saved.id);
        return exists ? prev.map((l) => (l.id === saved.id ? saved : l)) : [saved, ...prev];
      });
    },
    [persistItem]
  );

  const deleteLetter = useCallback(
    async (id: string) => {
      await removeItem('letters', id);
      setLetters((prev) => prev.filter((l) => l.id !== id));
    },
    [removeItem]
  );

  const saveMemoryAlbum = useCallback(
    async (item: MemoryAlbum) => {
      const saved = await persistItem('memoryAlbums', item);
      setMemoryAlbums((prev) => [saved, ...prev.filter((a) => a.id !== saved.id)]);
    },
    [persistItem]
  );

  const deleteMemoryAlbum = useCallback(
    async (id: string) => {
      await removeItem('memoryAlbums', id);
      setMemoryAlbums((prev) => prev.filter((a) => a.id !== id));
    },
    [removeItem]
  );

  const saveSoundtrack = useCallback(
    async (item: SoundtrackItem) => {
      const saved = await persistItem('soundtracks', item);
      setSoundtracks((prev) =>
        [saved, ...prev.filter((s) => s.id !== saved.id)].sort((a, b) => b.date.localeCompare(a.date))
      );
    },
    [persistItem]
  );

  const deleteSoundtrack = useCallback(
    async (id: string) => {
      await removeItem('soundtracks', id);
      setSoundtracks((prev) => prev.filter((s) => s.id !== id));
    },
    [removeItem]
  );

  const saveDreamItem = useCallback(
    async (item: DreamItem) => {
      const saved = await persistItem('dreamItems', item);
      setDreamItems((prev) => {
        const exists = prev.some((d) => d.id === saved.id);
        return exists ? prev.map((d) => (d.id === saved.id ? saved : d)) : [saved, ...prev];
      });
    },
    [persistItem]
  );

  const deleteDreamItem = useCallback(
    async (id: string) => {
      await removeItem('dreamItems', id);
      setDreamItems((prev) => prev.filter((d) => d.id !== id));
    },
    [removeItem]
  );

  const saveOpenWhenLetter = useCallback(
    async (item: OpenWhenLetter) => {
      const saved = await persistItem('openWhenLetters', item);
      setOpenWhenLetters((prev) =>
        [saved, ...prev.filter((l) => l.id !== saved.id)].sort((a, b) =>
          b.updatedAt.localeCompare(a.updatedAt)
        )
      );
    },
    [persistItem]
  );

  const deleteOpenWhenLetter = useCallback(
    async (id: string) => {
      await removeItem('openWhenLetters', id);
      setOpenWhenLetters((prev) => prev.filter((l) => l.id !== id));
    },
    [removeItem]
  );

  const saveTimeCapsule = useCallback(
    async (item: TimeCapsule) => {
      const saved = await persistItem('timeCapsules', item);
      setTimeCapsules((prev) =>
        [saved, ...prev.filter((c) => c.id !== saved.id)].sort((a, b) =>
          b.creationDate.localeCompare(a.creationDate)
        )
      );
    },
    [persistItem]
  );

  const deleteTimeCapsule = useCallback(
    async (id: string) => {
      await removeItem('timeCapsules', id);
      setTimeCapsules((prev) => prev.filter((c) => c.id !== id));
    },
    [removeItem]
  );

  const saveDayPicture = useCallback(
    async (item: DayPicture) => {
      const saved = await persistItem('dayPictures', item);
      setDayPictures((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
    },
    [persistItem]
  );

  const deleteDayPicture = useCallback(
    async (id: string) => {
      await removeItem('dayPictures', id);
      setDayPictures((prev) => prev.filter((p) => p.id !== id));
    },
    [removeItem]
  );

  const saveMonthlyChapter = useCallback(
    async (item: MonthlyChapter) => {
      const saved = await persistItem('monthlyChapters', item);
      setMonthlyChapters((prev) => [saved, ...prev.filter((c) => c.id !== saved.id)]);
    },
    [persistItem]
  );

  const deleteMonthlyChapter = useCallback(
    async (id: string) => {
      await removeItem('monthlyChapters', id);
      setMonthlyChapters((prev) => prev.filter((c) => c.id !== id));
    },
    [removeItem]
  );

  const saveScrapbook = useCallback(
    async (item: ScrapbookPage) => {
      const saved = await persistItem('scrapbooks', item);
      setScrapbooks((prev) =>
        [saved, ...prev.filter((s) => s.id !== saved.id)].sort((a, b) =>
          b.updatedAt.localeCompare(a.updatedAt)
        )
      );
    },
    [persistItem]
  );

  const deleteScrapbook = useCallback(
    async (id: string) => {
      await removeItem('scrapbooks', id);
      setScrapbooks((prev) => prev.filter((s) => s.id !== id));
    },
    [removeItem]
  );

  const saveVisionBoard = useCallback(
    async (item: VisionBoard) => {
      const saved = await persistItem('visionBoards', item);
      setVisionBoards((prev) =>
        [saved, ...prev.filter((v) => v.id !== saved.id)].sort((a, b) =>
          b.updatedAt.localeCompare(a.updatedAt)
        )
      );
    },
    [persistItem]
  );

  const deleteVisionBoard = useCallback(
    async (id: string) => {
      await removeItem('visionBoards', id);
      setVisionBoards((prev) => prev.filter((v) => v.id !== id));
    },
    [removeItem]
  );

  const saveCustomPage = useCallback(
    async (item: CustomJournalPage) => {
      const saved = await persistItem('customPages', item);
      setCustomPages((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
    },
    [persistItem]
  );

  const deleteCustomPage = useCallback(
    async (id: string) => {
      await removeItem('customPages', id);
      setCustomPages((prev) => prev.filter((p) => p.id !== id));
    },
    [removeItem]
  );

  const saveRecapReflection = useCallback(
    async (item: RecapReflection) => {
      const saved = await persistItem('recapReflections', item);
      setRecapReflections((prev) => [saved, ...prev.filter((r) => r.id !== saved.id)]);
    },
    [persistItem]
  );

  const saveLittleThing = useCallback(
    async (item: LittleThing) => {
      const saved = await persistItem('littleThings', item);
      setLittleThings((prev) => [saved, ...prev.filter((t) => t.id !== saved.id)]);
    },
    [persistItem]
  );

  const deleteLittleThing = useCallback(
    async (id: string) => {
      await removeItem('littleThings', id);
      setLittleThings((prev) => prev.filter((t) => t.id !== id));
    },
    [removeItem]
  );

  const saveLittleGoal = useCallback(
    async (item: LittleGoal) => {
      const saved = await persistItem('littleGoals', item);
      setLittleGoals((prev) => {
        const exists = prev.some((g) => g.id === saved.id);
        return exists ? prev.map((g) => (g.id === saved.id ? saved : g)) : [...prev, saved];
      });
    },
    [persistItem]
  );

  const deleteLittleGoal = useCallback(
    async (id: string) => {
      await removeItem('littleGoals', id);
      setLittleGoals((prev) => prev.filter((g) => g.id !== id));
    },
    [removeItem]
  );

  const loadDemoScrapbook = useCallback(async () => {
    const demo = createDemoData(getTodayDateStr());
    const tagUser = <T extends { id: string }>(arr: T[]) =>
      authUser ? arr.map((x) => ({ ...x, userId: authUser.id })) : arr;

    await Promise.all([
      bulkPutInStore('entries', tagUser(demo.entries)),
      bulkPutInStore('moodLogs', tagUser(demo.moodLogs)),
      bulkPutInStore('gratitudes', tagUser(demo.gratitudes)),
      bulkPutInStore('memories', tagUser(demo.memories)),
      bulkPutInStore('habits', tagUser(demo.habits)),
      bulkPutInStore('goals', tagUser(demo.goals)),
      bulkPutInStore('affirmations', tagUser(demo.affirmations)),
      bulkPutInStore('wins', tagUser(demo.wins)),
      bulkPutInStore('letters', tagUser(demo.letters)),
      bulkPutInStore('littleThings', tagUser(demo.littleThings)),
      bulkPutInStore('littleGoals', tagUser(demo.littleGoals)),
      bulkPutInStore('scrapbooks', tagUser(demo.scrapbooks)),
    ]);

    if (authUser) {
      await bulkMigrateLocalRecordsToCloud(authUser.id, {
        entries: demo.entries as unknown as ({ id: string } & Record<string, unknown>)[],
        moodLogs: demo.moodLogs as unknown as ({ id: string } & Record<string, unknown>)[],
        gratitudes: demo.gratitudes as unknown as ({ id: string } & Record<string, unknown>)[],
        memories: demo.memories as unknown as ({ id: string } & Record<string, unknown>)[],
        habits: demo.habits as unknown as ({ id: string } & Record<string, unknown>)[],
        goals: demo.goals as unknown as ({ id: string } & Record<string, unknown>)[],
        affirmations: demo.affirmations as unknown as ({ id: string } & Record<string, unknown>)[],
        wins: demo.wins as unknown as ({ id: string } & Record<string, unknown>)[],
        letters: demo.letters as unknown as ({ id: string } & Record<string, unknown>)[],
        scrapbooks: demo.scrapbooks as unknown as ({ id: string } & Record<string, unknown>)[],
      });
    }

    const fresh = await loadAllDiaryStores();
    applyLoadedStores(fresh);
    showToast('Sample scrapbook loaded! Edit or clear anytime ✨');
  }, [applyLoadedStores, authUser, showToast]);

  const clearAllUserData = useCallback(async () => {
    await clearAllStores();
    applyLoadedStores({
      entries: [],
      voiceEntries: [],
      brainDumps: [],
      moodLogs: [],
      gratitudes: [],
      memories: [],
      memoryAlbums: [],
      soundtracks: [],
      habits: [],
      goals: [],
      dreamItems: [],
      affirmations: [],
      wins: [],
      letters: [],
      openWhenLetters: [],
      timeCapsules: [],
      dayPictures: [],
      monthlyChapters: [],
      scrapbooks: [],
      visionBoards: [],
      customPages: [],
      recapReflections: [],
      littleThings: [],
      littleGoals: [],
    });
    setSelectedEntryId(null);
    showToast('All local data cleared cleanly.', 'info');
  }, [applyLoadedStores, showToast]);

  const importFullBackup = useCallback(
    async (
      parsed: { preferences?: Partial<UserPreferences>; data?: Record<string, unknown> },
      mode: 'replace' | 'merge' = 'replace'
    ) => {
      if (parsed.preferences) {
        updatePreferences(parsed.preferences);
      }
      const d = parsed.data || {};
      const asArray = <T extends { id: string }>(k: string): T[] => {
        const raw = Array.isArray(d[k]) ? (d[k] as T[]) : [];
        return authUser ? raw.map((item) => ({ ...item, userId: authUser.id })) : raw;
      };

      if (mode === 'replace') {
        await clearAllStores();
      }

      const payloadMap: Partial<Record<StoreName, unknown[]>> = {};
      for (const store of ALL_STORES) {
        const items = asArray(store);
        payloadMap[store] = items;
        await bulkPutInStore(store, items as never[]);
      }

      if (authUser) {
        await bulkMigrateLocalRecordsToCloud(
          authUser.id,
          payloadMap as Partial<Record<StoreName, ({ id: string } & Record<string, unknown>)[]>>
        );
      }

      const fresh = await loadAllDiaryStores();
      applyLoadedStores(fresh);
      showToast('Backup restored successfully! 💌');
    },
    [applyLoadedStores, authUser, showToast, updatePreferences]
  );

  return (
    <DiaryContext.Provider
      value={{
        isLoading,
        supabaseReady: isSupabaseConfigured,
        authUser,
        authProfile,
        offlineMode,
        enterOfflineMode,
        exitOfflineMode,
        isPasswordRecovery,
        clearPasswordRecovery,
        showOnboarding,
        completeOnboarding,
        pendingLocalCount,
        migrateLocalDataToCloud,
        dismissLocalMigration,
        signUpWithEmail,
        signInWithEmail,
        signInWithGoogle,
        sendPasswordReset,
        updateUserPassword,
        resendVerificationEmail,
        signOutUser,
        deleteOwnAccount,
        activePage,
        setActivePage,
        diaryTab,
        setDiaryTab,
        memoriesTab,
        setMemoriesTab,
        mySpaceTab,
        setMySpaceTab,
        createTab,
        setCreateTab,
        selectedEntryId,
        setSelectedEntryId,
        draftDateOverride,
        setDraftDateOverride,
        openEntryById,
        startNewEntryForDate,
        searchOpen,
        setSearchOpen,
        preferences,
        updatePreferences,
        activeTheme,
        allThemes,
        saveCustomTheme,
        deleteCustomTheme,
        entries,
        voiceEntries,
        brainDumps,
        moodLogs,
        gratitudes,
        memories,
        memoryAlbums,
        soundtracks,
        habits,
        goals,
        dreamItems,
        affirmations,
        wins,
        letters,
        openWhenLetters,
        timeCapsules,
        dayPictures,
        monthlyChapters,
        scrapbooks,
        visionBoards,
        customPages,
        recapReflections,
        littleThings,
        littleGoals,
        journalingStreak,
        readyUnlockCount,
        saveEntry,
        deleteEntry,
        saveVoiceEntry,
        deleteVoiceEntry,
        saveBrainDump,
        deleteBrainDump,
        saveMoodLog,
        deleteMoodLog,
        saveGratitude,
        deleteGratitude,
        saveMemory,
        deleteMemory,
        saveMemoryAlbum,
        deleteMemoryAlbum,
        saveSoundtrack,
        deleteSoundtrack,
        saveHabit,
        deleteHabit,
        toggleHabitDate,
        saveGoal,
        deleteGoal,
        saveDreamItem,
        deleteDreamItem,
        saveAffirmation,
        deleteAffirmation,
        saveWin,
        deleteWin,
        saveLetter,
        deleteLetter,
        saveOpenWhenLetter,
        deleteOpenWhenLetter,
        saveTimeCapsule,
        deleteTimeCapsule,
        saveDayPicture,
        deleteDayPicture,
        saveMonthlyChapter,
        deleteMonthlyChapter,
        saveScrapbook,
        deleteScrapbook,
        saveVisionBoard,
        deleteVisionBoard,
        saveCustomPage,
        deleteCustomPage,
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
