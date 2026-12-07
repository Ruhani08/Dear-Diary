export type PageRoute =
  | 'home'
  | 'diary'
  | 'memories'
  | 'create'
  | 'my-space'
  | 'profile';

export type DiaryTab =
  | 'daily'
  | 'voice'
  | 'future-me'
  | 'open-when'
  | 'gratitude'
  | 'brain-dump';

export type MemoriesTab =
  | 'museum'
  | 'take-me-back'
  | 'capsules'
  | 'soundtrack'
  | 'pixels';

export type MySpaceTab =
  | 'dreams'
  | 'habits-goals'
  | 'affirmations-mood'
  | 'chapters-wrapped'
  | 'stamps';

export type CreateTab = 'scrapbook' | 'vision' | 'custom-pages';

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
  storagePath?: string;
  caption: string;
  rotation: number;
}

export interface EntryVoiceClip {
  id: string;
  audioUrl: string;
  storagePath?: string;
  durationSec: number;
  createdAt: string;
}

export interface PlacedSticker {
  id: string;
  stickerId: string;
  x: number;
  y: number;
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
  userId?: string;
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
  voiceClips?: EntryVoiceClip[];
  stickers: PlacedSticker[];
  washiTapes: EntryWashiTape[];
  isFavorite: boolean;
  isPinned: boolean;
  excludeFromRandom?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VoiceDiaryEntry {
  id: string;
  userId?: string;
  title: string;
  date: string;
  mood: MoodId;
  audioUrl: string;
  storagePath?: string;
  durationSec: number;
  note: string;
  transcript?: string;
  tags: string[];
  excludeFromRandom?: boolean;
  createdAt: string;
}

export interface BrainDumpItem {
  id: string;
  userId?: string;
  date: string;
  text: string;
  color: string;
  tags: string[];
  createdAt: string;
}

export interface MoodLog {
  id: string;
  userId?: string;
  date: string;
  mood: MoodId;
  note: string;
  intensity: number;
  createdAt: string;
}

export interface GratitudeEntry {
  id: string;
  userId?: string;
  date: string;
  threeThings: [string, string, string];
  someoneSpecial: string;
  somethingBeautiful: string;
  selfAppreciation: string;
  photoDataUrl?: string;
  storagePath?: string;
  createdAt: string;
}

export type MemoryCategory =
  | 'photo'
  | 'screenshot'
  | 'outfit'
  | 'college'
  | 'achievement'
  | 'conversation'
  | 'ticket'
  | 'moment'
  | 'voice'
  | 'milestone'
  | 'song'
  | 'place'
  | 'special-day'
  | 'birthday';

export interface MemoryAlbum {
  id: string;
  userId?: string;
  name: string;
  description: string;
  coverImage?: string;
  color: string;
  createdAt: string;
}

export interface MemoryItem {
  id: string;
  userId?: string;
  title: string;
  date: string;
  description: string;
  photos: string[];
  photoPaths?: string[];
  voiceUrl?: string;
  coverImage?: string;
  albumId?: string;
  mood?: MoodId;
  tags: string[];
  category: MemoryCategory;
  isPinned: boolean;
  songTitle?: string;
  location?: string;
  unlockDate?: string;
  excludeFromRandom?: boolean;
  createdAt: string;
}

export interface SoundtrackItem {
  id: string;
  userId?: string;
  songTitle: string;
  artist: string;
  albumArtUrl?: string;
  musicLink?: string;
  story: string;
  date: string;
  linkedType?: 'entry' | 'memory' | 'scrapbook' | 'milestone' | 'date';
  linkedId?: string;
  linkedLabel?: string;
  createdAt: string;
}

export interface Habit {
  id: string;
  userId?: string;
  name: string;
  icon: string;
  color: string;
  targetPerWeek: number;
  completedDates: string[];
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
  userId?: string;
  title: string;
  description: string;
  category: GoalCategory;
  targetDate?: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export type DreamSectionId =
  | 'places'
  | 'lifestyle'
  | 'experiences'
  | 'career'
  | 'personal-goals'
  | 'bucket-list'
  | 'to-buy'
  | 'to-have';

export interface DreamItem {
  id: string;
  userId?: string;
  section: DreamSectionId;
  title: string;
  note: string;
  imageUrl?: string;
  completed: boolean;
  createdAt: string;
}

export interface AffirmationItem {
  id: string;
  userId?: string;
  text: string;
  isFavorite: boolean;
  isCustom: boolean;
  createdAt: string;
}

export interface DailyWin {
  id: string;
  userId?: string;
  date: string;
  text: string;
  createdAt: string;
}

export interface LetterAttachment {
  id: string;
  name: string;
  kind: 'photo' | 'audio' | 'video' | 'note';
  dataUrl: string;
}

export interface FutureLetter {
  id: string;
  userId?: string;
  title: string;
  body: string;
  writtenDate: string;
  openDate: string;
  durationPreset?: '1m' | '3m' | '6m' | '1y' | '3y' | '5y' | 'custom';
  status?: 'draft' | 'sealed' | 'opened';
  envelopeColor?: string;
  attachments?: LetterAttachment[];
  thoughtThen?: string;
  lifeNow?: string;
  openedAt?: string;
  mood?: MoodId;
  excludeFromRandom?: boolean;
  createdAt: string;
}

export interface OpenWhenLetter {
  id: string;
  userId?: string;
  title: string;
  conditionPrompt: string;
  body: string;
  photoUrl?: string;
  envelopeStyle: 'blush' | 'cream' | 'lavender' | 'sage' | 'vintage';
  openDate?: string;
  status: 'draft' | 'sealed' | 'opened';
  openedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CapsuleAttachment {
  id: string;
  name: string;
  kind: 'photo' | 'audio' | 'video' | 'letter' | 'entry' | 'prediction' | 'goal' | 'screenshot';
  dataUrl?: string;
  textContent?: string;
}

export interface TimeCapsule {
  id: string;
  userId?: string;
  title: string;
  description: string;
  creationDate: string;
  unlockDate: string;
  coverColor: string;
  coverSticker: string;
  status: 'draft' | 'sealed' | 'opened';
  prediction: string;
  attachments: CapsuleAttachment[];
  reflectionAfterOpening?: string;
  openedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DayPicture {
  id: string; // YYYY-MM-DD
  userId?: string;
  date: string;
  imageUrl: string;
  caption: string;
  createdAt: string;
}

export interface MonthlyChapter {
  id: string; // YYYY-MM
  userId?: string;
  monthKey: string;
  title: string;
  coverColor: string;
  coverImage?: string;
  reflection: string;
  createdAt: string;
}

export interface LittleThing {
  id: string;
  userId?: string;
  text: string;
  date: string;
  color: string;
  rotation: number;
  createdAt: string;
}

export interface LittleGoal {
  id: string;
  userId?: string;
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
  text?: string;
  fontFamily?: 'hand' | 'script' | 'body' | 'serif';
  fontSize?: number;
  textColor?: string;
  bgColor?: string;
  imageDataUrl?: string;
  storagePath?: string;
  stickerId?: string;
  tapePattern?: WashiPatternId;
  doodleId?: string;
  frameStyle?: 'polaroid' | 'lace' | 'stamp' | 'tape-corners';
  caption?: string;
}

export interface ScrapbookPage {
  id: string;
  userId?: string;
  title: string;
  backgroundColor: string;
  pattern: 'plain' | 'dots' | 'grid' | 'lined' | 'gingham' | 'hearts';
  elements: ScrapbookElement[];
  excludeFromRandom?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VisionBoardCard {
  id: string;
  title: string;
  affirmation: string;
  category: string;
  imageUrl?: string;
  color: string;
  // Interactive canvas positioning
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rotation?: number;
  stickerId?: string;
}

export interface VisionBoard {
  id: string;
  userId?: string;
  title: string;
  year: string;
  backgroundColor: string;
  templateName?: string;
  cards: VisionBoardCard[];
  createdAt: string;
  updatedAt: string;
}

export interface CustomJournalPage {
  id: string;
  userId?: string;
  name: string;
  baseTemplate: TemplateId;
  pageColor: string;
  headerNote: string;
  stickers: PlacedSticker[];
  washiTapes: EntryWashiTape[];
  createdAt: string;
}

export interface RecapReflection {
  id: string;
  userId?: string;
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
  favoriteColor: string;
  avatarUrl: string;
  themeId: string;
  darkMode: boolean;
  customBackgroundColor: string;
  customPageColor: string;
  bodyFont: BodyFontId;
  handwrittenFont: HandwrittenFontId;
  fontSize: number;
  cardStyle: CardStyle;
  sidebarStyle: SidebarStyle;
  showStickers: boolean;
  showDoodles: boolean;
  defaultTemplate: TemplateId;
  reminderEnabled: boolean;
  reminderTime: string;
  lastReminderDismissedDate: string;
  customThemes: ThemePalette[];
}

export interface AuthProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  favoriteColor: string;
  onboardingCompleted: boolean;
  createdAt: string;
}
