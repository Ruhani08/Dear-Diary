import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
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
  RecapReflection,
  ScrapbookPage,
} from '../types/diary';

export type StoreName =
  | 'entries'
  | 'moodLogs'
  | 'gratitudes'
  | 'memories'
  | 'habits'
  | 'goals'
  | 'affirmations'
  | 'wins'
  | 'letters'
  | 'scrapbooks'
  | 'recapReflections'
  | 'littleThings'
  | 'littleGoals';

interface DearDiaryDB extends DBSchema {
  entries: { key: string; value: JournalEntry };
  moodLogs: { key: string; value: MoodLog };
  gratitudes: { key: string; value: GratitudeEntry };
  memories: { key: string; value: MemoryItem };
  habits: { key: string; value: Habit };
  goals: { key: string; value: GoalItem };
  affirmations: { key: string; value: AffirmationItem };
  wins: { key: string; value: DailyWin };
  letters: { key: string; value: FutureLetter };
  scrapbooks: { key: string; value: ScrapbookPage };
  recapReflections: { key: string; value: RecapReflection };
  littleThings: { key: string; value: LittleThing };
  littleGoals: { key: string; value: LittleGoal };
}

const DB_NAME = 'dear-diary-universe-db';
const DB_VERSION = 1;

const ALL_STORES: StoreName[] = [
  'entries',
  'moodLogs',
  'gratitudes',
  'memories',
  'habits',
  'goals',
  'affirmations',
  'wins',
  'letters',
  'scrapbooks',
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
  ] = await Promise.all([
    getAllFromStore('entries'),
    getAllFromStore('moodLogs'),
    getAllFromStore('gratitudes'),
    getAllFromStore('memories'),
    getAllFromStore('habits'),
    getAllFromStore('goals'),
    getAllFromStore('affirmations'),
    getAllFromStore('wins'),
    getAllFromStore('letters'),
    getAllFromStore('scrapbooks'),
    getAllFromStore('recapReflections'),
    getAllFromStore('littleThings'),
    getAllFromStore('littleGoals'),
  ]);

  return {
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
  };
}
