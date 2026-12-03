export type PageRoute =
  | 'home'
  | 'diary'
  | 'calendar'
  | 'mood'
  | 'gratitude'
  | 'memories'
  | 'growth'
  | 'scrapbook'
  | 'recap'
  | 'collection'
  | 'customization'
  | 'settings';

export type MoodId =
  | 'happy'
  | 'peaceful'
  | 'excited'
  | 'grateful'
  | 'loved'
  | 'motivated'
  | 'anxious'
  | 'sad'
  | 'tired'
  | 'overwhelmed'
  | 'confused'
  | 'neutral';

export type TemplateId =
  | 'classic'
  | 'pink-scrapbook'
  | 'minimal'
  | 'photo-diary'
  | 'gratitude'
  | 'brain-dump'
  | 'weekly-reflection'
  | 'travel'
  | 'letter'
  | 'little-moments';

export type EntryCategory =
  | 'Daily Life'
  | 'Self-Reflection'
  | 'Memories'
  | 'Gratitude'
  | 'Growth'
  | 'Travel'
  | 'Letters'
  | 'Creative';

export interface EntryPhoto {
  id: string;
  dataUrl: string;
  caption: string;
  rotation: number;
}

export interface PlacedSticker {
  id: string;
  stickerId: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  rotation: number;
  scale: number;
}

export type WashiPatternId =
  | 'pink-gingham'
  | 'blush-dots'
  | 'sage-stripes'
  | 'lavender-stars'
  | 'cream-floral'
  | 'kraft-tape'
  | 'coquette-bows';

export interface EntryWashiTape {
  id: string;
  pattern: WashiPatternId;
  position: 'top-left' | 'top-right' | 'top-center' | 'bottom-left' | 'bottom-right';
  rotation: number;
}

export interface JournalPrompts {
  feeling: string;
  happened: string;
  madeMeSmile: string;
  challengedMe: string;
  gratefulFor: string;
  learned: string;
  proudOf: string;
  wantToRemember: string;
  futureSelfNote: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  dayOfWeek: string;
  mood: MoodId;
  weather: string;
  location: string;
  tags: string[];
  category: EntryCategory;
  template: TemplateId;
  pageColor: string;
  prompts: JournalPrompts;
  contentHtml: string;
  handwrittenNote: string;
  photos: EntryPhoto[];
  stickers: PlacedSticker[];
  washiTapes: EntryWashiTape[];
  isFavorite: boolean;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MoodLog {
  id: string;
  date: string; // YYYY-MM-DD
  mood: MoodId;
  note: string;
  intensity: number; // 1..5
  createdAt: string;
}

export interface GratitudeEntry {
  id: string;
  date: string;
  threeThings: [string, string, string];
  someoneSpecial: string;
  somethingBeautiful: string;
  selfAppreciation: string;
  photoDataUrl?: string;
  createdAt: string;
}

export type MemoryCategory =
  | 'photo'
  | 'special-day'
  | 'birthday'
  | 'achievement'
  | 'conversation'
  | 'song'
  | 'place'
  | 'moment'
  | 'milestone';

export interface MemoryItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  description: string;
  photos: string[];
  tags: string[];
  category: MemoryCategory;
  isPinned: boolean;
  songTitle?: string;
  location?: string;
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  targetPerWeek: number;
  completedDates: string[]; // YYYY-MM-DD[]
  createdAt: string;
}

export type GoalCategory =
  | 'short-term'
  | 'long-term'
  | 'academic'
  | 'personal'
  | 'career'
  | 'bucket-list';

export interface GoalItem {
  id: string;
  title: string;
  description: string;
  category: GoalCategory;
  targetDate?: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface AffirmationItem {
  id: string;
  text: string;
  isFavorite: boolean;
  isCustom: boolean;
  createdAt: string;
}

export interface DailyWin {
  id: string;
  date: string;
  text: string;
  createdAt: string;
}

export interface FutureLetter {
  id: string;
  title: string;
  body: string;
  writtenDate: string; // YYYY-MM-DD
  openDate: string; // YYYY-MM-DD
  openedAt?: string;
  mood?: MoodId;
  createdAt: string;
}

export interface LittleThing {
  id: string;
  text: string;
  date: string;
  color: string;
  rotation: number;
  createdAt: string;
}

export interface LittleGoal {
  id: string;
  date: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

export type ScrapbookElementType = 'text' | 'photo' | 'sticker' | 'tape' | 'doodle' | 'frame';

export interface ScrapbookElement {
  id: string;
  type: ScrapbookElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  // Type-specific fields
  text?: string;
  fontFamily?: 'hand' | 'script' | 'body' | 'serif';
  fontSize?: number;
  textColor?: string;
  bgColor?: string;
  imageDataUrl?: string;
  stickerId?: string;
  tapePattern?: WashiPatternId;
  doodleId?: string;
  frameStyle?: 'polaroid' | 'lace' | 'stamp' | 'tape-corners';
  caption?: string;
}

export interface ScrapbookPage {
  id: string;
  title: string;
  backgroundColor: string;
  pattern: 'plain' | 'dots' | 'grid' | 'lined' | 'gingham' | 'hearts';
  elements: ScrapbookElement[];
  createdAt: string;
  updatedAt: string;
}

export interface RecapReflection {
  id: string; // e.g. 'weekly-2026-W49' or 'monthly-2026-12'
  type: 'weekly' | 'monthly';
  periodKey: string;
  wentWell: string;
  wantToImprove: string;
  lessonsLearned: string;
  updatedAt: string;
}

export type CardStyle = 'scrapbook' | 'soft' | 'polaroid' | 'minimal';
export type SidebarStyle = 'paper' | 'tinted' | 'glass';
export type HandwrittenFontId = 'Caveat' | 'Dancing Script' | 'Patrick Hand' | 'Homemade Apple';
export type BodyFontId = 'Quicksand' | 'Nunito' | 'Lora' | 'Playfair Display';

export interface ThemePalette {
  id: string;
  name: string;
  description: string;
  isCustom?: boolean;
  light: {
    bgPage: string;
    bgCard: string;
    bgCardAlt: string;
    bgSidebar: string;
    accent: string;
    accentHover: string;
    accentSoft: string;
    secondary: string;
    textMain: string;
    textMuted: string;
    border: string;
    paperLine: string;
  };
  dark: {
    bgPage: string;
    bgCard: string;
    bgCardAlt: string;
    bgSidebar: string;
    accent: string;
    accentHover: string;
    accentSoft: string;
    secondary: string;
    textMain: string;
    textMuted: string;
    border: string;
    paperLine: string;
  };
}

export interface UserPreferences {
  userName: string;
  diaryTitle: string;
  welcomeSubtitle: string;
  themeId: string;
  darkMode: boolean;
  customBackgroundColor: string; // '' means use theme default
  customPageColor: string; // '' means use theme default
  bodyFont: BodyFontId;
  handwrittenFont: HandwrittenFontId;
  fontSize: number; // 14..19
  cardStyle: CardStyle;
  sidebarStyle: SidebarStyle;
  showStickers: boolean;
  showDoodles: boolean;
  defaultTemplate: TemplateId;
  reminderEnabled: boolean;
  reminderTime: string; // HH:MM
  lastReminderDismissedDate: string;
  customThemes: ThemePalette[];
}
