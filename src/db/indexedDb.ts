import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  AffirmationItem,
  BrainDumpItem,
  CustomJournalPage,
  DailyWin,
  DayPicture,
  DreamItem,
  FutureLetter,
  GoalItem,
  GratitudeEntry,
  Habit,
  JournalEntry,
  LittleGoal,
  LittleThing,
  MemoryAlbum,
  MemoryItem,
  MonthlyChapter,
  MoodLog,
  OpenWhenLetter,
  RecapReflection,
  ScrapbookPage,
  SoundtrackItem,
  TimeCapsule,
  VisionBoard,
  VoiceDiaryEntry,
} from '../types/diary';

export type StoreName =
  | 'entries'
  | 'voiceEntries'
  | 'brainDumps'
  | 'moodLogs'
  | 'gratitudes'
  | 'memories'
  | 'memoryAlbums'
  | 'soundtracks'
  | 'habits'
  | 'goals'
  | 'dreamItems'
  | 'affirmations'
  | 'wins'
  | 'letters'
  | 'openWhenLetters'
  | 'timeCapsules'
  | 'dayPictures'
  | 'monthlyChapters'
  | 'scrapbooks'
  | 'visionBoards'
  | 'customPages'
  | 'recapReflections'
  | 'littleThings'
  | 'littleGoals';

interface DearDiaryDB extends DBSchema {
  entries: { key: string; value: JournalEntry };
  voiceEntries: { key: string; value: VoiceDiaryEntry };
  brainDumps: { key: string; value: BrainDumpItem };
  moodLogs: { key: string; value: MoodLog };
  gratitudes: { key: string; value: GratitudeEntry };
  memories: { key: string; value: MemoryItem };
  memoryAlbums: { key: string; value: MemoryAlbum };
  soundtracks: { key: string; value: SoundtrackItem };
  habits: { key: string; value: Habit };
  goals: { key: string; value: GoalItem };
  dreamItems: { key: string; value: DreamItem };
  affirmations: { key: string; value: AffirmationItem };
  wins: { key: string; value: DailyWin };
  letters: { key: string; value: FutureLetter };
  openWhenLetters: { key: string; value: OpenWhenLetter };
  timeCapsules: { key: string; value: TimeCapsule };
  dayPictures: { key: string; value: DayPicture };
  monthlyChapters: { key: string; value: MonthlyChapter };
  scrapbooks: { key: string; value: ScrapbookPage };
  visionBoards: { key: string; value: VisionBoard };
  customPages: { key: string; value: CustomJournalPage };
  recapReflections: { key: string; value: RecapReflection };
  littleThings: { key: string; value: LittleThing };
  littleGoals: { key: string; value: LittleGoal };
}

const DB_NAME = 'dear-diary-universe-db';
const DB_VERSION = 3;

export const ALL_STORES: StoreName[] = [
  'entries',
  'voiceEntries',
  'brainDumps',
  'moodLogs',
  'gratitudes',
  'memories',
  'memoryAlbums',
  'soundtracks',
  'habits',
  'goals',
  'dreamItems',
  'affirmations',
  'wins',
  'letters',
  'openWhenLetters',
  'timeCapsules',
  'dayPictures',
  'monthlyChapters',
  'scrapbooks',
  'visionBoards',
  'customPages',
  'recapReflections',
  'littleThings',
  'littleGoals',
];

let dbPromise: Promise<IDBPDatabase<DearDiaryDB>> | null = null;

function getDb(): Promise<IDBPDatabase<DearDiaryDB>> {
  if (!dbPromise) {
    dbPromise = openDB<DearDiaryDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        for (const storeName of ALL_STORES) {
          if (!db.objectStoreNames.contains(storeName)) {
            db.createObjectStore(storeName, { keyPath: 'id' });
          }
        }
      },
    });
  }
  return dbPromise;
}

export async function getAllFromStore<K extends StoreName>(
  storeName: K
): Promise<DearDiaryDB[K]['value'][]> {
  const db = await getDb();
  return db.getAll(storeName);
}

export async function putInStore<K extends StoreName>(
  storeName: K,
  value: DearDiaryDB[K]['value']
): Promise<void> {
  const db = await getDb();
  await db.put(storeName, value);
}

export async function bulkPutInStore<K extends StoreName>(
  storeName: K,
  values: DearDiaryDB[K]['value'][]
): Promise<void> {
  if (values.length === 0) return;
  const db = await getDb();
  const tx = db.transaction(storeName, 'readwrite');
  for (const val of values) {
    tx.store.put(val);
  }
  await tx.done;
}

export async function deleteFromStore<K extends StoreName>(
  storeName: K,
  id: string
): Promise<void> {
  const db = await getDb();
  await db.delete(storeName, id);
}

export async function clearAllStores(): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(ALL_STORES, 'readwrite');
  for (const storeName of ALL_STORES) {
    tx.objectStore(storeName).clear();
  }
  await tx.done;
}

export async function loadAllDiaryStores() {
  const [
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
  ] = await Promise.all([
    getAllFromStore('entries'),
    getAllFromStore('voiceEntries'),
    getAllFromStore('brainDumps'),
    getAllFromStore('moodLogs'),
    getAllFromStore('gratitudes'),
    getAllFromStore('memories'),
    getAllFromStore('memoryAlbums'),
    getAllFromStore('soundtracks'),
    getAllFromStore('habits'),
    getAllFromStore('goals'),
    getAllFromStore('dreamItems'),
    getAllFromStore('affirmations'),
    getAllFromStore('wins'),
    getAllFromStore('letters'),
    getAllFromStore('openWhenLetters'),
    getAllFromStore('timeCapsules'),
    getAllFromStore('dayPictures'),
    getAllFromStore('monthlyChapters'),
    getAllFromStore('scrapbooks'),
    getAllFromStore('visionBoards'),
    getAllFromStore('customPages'),
    getAllFromStore('recapReflections'),
    getAllFromStore('littleThings'),
    getAllFromStore('littleGoals'),
  ]);

  return {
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
  };
}
