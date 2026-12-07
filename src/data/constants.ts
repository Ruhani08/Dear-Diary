import type {
  AffirmationItem,
  DailyWin,
  DreamSectionId,
  EntryCategory,
  FutureLetter,
  GoalCategory,
  GoalItem,
  GratitudeEntry,
  Habit,
  JournalEntry,
  LittleGoal,
  LittleThing,
  MemoryCategory,
  MemoryItem,
  MoodId,
  MoodLog,
  ScrapbookPage,
  TemplateId,
  ThemePalette,
  UserPreferences,
  WashiPatternId,
} from '../types/diary';

export interface MoodDefinition {
  id: MoodId;
  label: string;
  emoji: string;
  color: string;
  bgSoft: string;
  affirmation: string;
  category: 'bright' | 'calm' | 'tender' | 'heavy';
}

export const MOODS: MoodDefinition[] = [
  {
    id: 'happy',
    label: 'Happy',
    emoji: '🌸',
    color: '#E57396',
    bgSoft: '#FDE8EF',
    affirmation: 'Savor this light feeling—you deserve moments that feel effortless.',
    category: 'bright',
  },
  {
    id: 'peaceful',
    label: 'Peaceful',
    emoji: '🕊️',
    color: '#7BA996',
    bgSoft: '#E9F5EF',
    affirmation: 'Quiet peace is a gift. Let yourself linger in this softness.',
    category: 'calm',
  },
  {
    id: 'excited',
    label: 'Excited',
    emoji: '✨',
    color: '#E89B4C',
    bgSoft: '#FFF2E0',
    affirmation: 'Your spark is contagious! Bottle up this curiosity and joy.',
    category: 'bright',
  },
  {
    id: 'grateful',
    label: 'Grateful',
    emoji: '🌷',
    color: '#D47B8E',
    bgSoft: '#FCECF0',
    affirmation: 'Noticing the little good things turns ordinary days into keepsakes.',
    category: 'bright',
  },
  {
    id: 'loved',
    label: 'Loved',
    emoji: '💌',
    color: '#D96B84',
    bgSoft: '#FDE7ED',
    affirmation: 'Hold onto the warmth of being cared for—and caring for yourself.',
    category: 'bright',
  },
  {
    id: 'motivated',
    label: 'Motivated',
    emoji: '🌱',
    color: '#6C9A7F',
    bgSoft: '#EAF4EE',
    affirmation: 'Small, gentle steps count just as much as giant leaps.',
    category: 'calm',
  },
  {
    id: 'anxious',
    label: 'Anxious',
    emoji: '🫧',
    color: '#8B9BBF',
    bgSoft: '#EDF1FA',
    affirmation: 'It is okay to feel unsettled. Take one slow breath—you are safe right now.',
    category: 'heavy',
  },
  {
    id: 'sad',
    label: 'Sad',
    emoji: '🌧️',
    color: '#7A8CA8',
    bgSoft: '#EBF0F7',
    affirmation: 'Every tear and tender ache is valid. Be extra gentle with yourself today.',
    category: 'tender',
  },
  {
    id: 'tired',
    label: 'Tired',
    emoji: '🌙',
    color: '#9B89B3',
    bgSoft: '#F2EEF8',
    affirmation: 'Rest is not earned; it is essential. You have done enough for today.',
    category: 'tender',
  },
  {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    emoji: '🧶',
    color: '#B8897E',
    bgSoft: '#F8EEEC',
    affirmation: 'You do not have to untangle everything tonight. One tiny thread at a time.',
    category: 'heavy',
  },
  {
    id: 'confused',
    label: 'Confused',
    emoji: '☁️',
    color: '#9BA0A8',
    bgSoft: '#F1F2F4',
    affirmation: 'Not knowing what comes next is part of growing. Clarity will find you.',
    category: 'tender',
  },
  {
    id: 'neutral',
    label: 'Neutral',
    emoji: '🍵',
    color: '#9A8C7D',
    bgSoft: '#F4F0EC',
    affirmation: 'Quiet, ordinary days are valid chapters of your story too.',
    category: 'calm',
  },
];

export const MOOD_MAP: Record<MoodId, MoodDefinition> = MOODS.reduce(
  (acc, m) => {
    acc[m.id] = m;
    return acc;
  },
  {} as Record<MoodId, MoodDefinition>
);

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  tagline: string;
  icon: string;
  defaultPageColor: string;
  paperStyle: 'lined' | 'scrapbook' | 'minimal' | 'polaroid' | 'gratitude' | 'dotted' | 'grid' | 'postcard' | 'letter' | 'cards';
  accentColor: string;
  defaultCategory: EntryCategory;
  suggestedPrompts: (keyof JournalEntryPromptsMeta)[];
}

interface JournalEntryPromptsMeta {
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

export const PROMPT_LABELS: { key: keyof JournalEntryPromptsMeta; label: string; placeholder: string }[] = [
  { key: 'feeling', label: 'How am I feeling today?', placeholder: 'Check in with your heart without any judgment...' },
  { key: 'happened', label: 'What happened today?', placeholder: 'Little moments, conversations, highlights...' },
  { key: 'madeMeSmile', label: 'What made me smile?', placeholder: 'A warm drink, a song, a kind message...' },
  { key: 'challengedMe', label: 'What challenged me?', placeholder: 'Something heavy or tricky you navigated...' },
  { key: 'gratefulFor', label: 'What am I grateful for?', placeholder: 'Things big or tiny that brought warmth...' },
  { key: 'learned', label: 'What did I learn today?', placeholder: 'A gentle realization about life or yourself...' },
  { key: 'proudOf', label: 'What am I proud of?', placeholder: 'Even getting out of bed or drinking water counts...' },
  { key: 'wantToRemember', label: 'What do I want to remember?', placeholder: 'A feeling or detail worth keeping forever...' },
  { key: 'futureSelfNote', label: 'A little note to my future self', placeholder: 'Words of encouragement for future you...' },
];

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'classic',
    name: 'Classic Diary',
    tagline: 'Lined notebook paper with cozy handwritten margins',
    icon: '📓',
    defaultPageColor: '#FFFDF8',
    paperStyle: 'lined',
    accentColor: '#C47E8B',
    defaultCategory: 'Daily Life',
    suggestedPrompts: ['feeling', 'happened', 'madeMeSmile', 'wantToRemember'],
  },
  {
    id: 'pink-scrapbook',
    name: 'Pink Scrapbook',
    tagline: 'Blush paper, stickers, bows & washi tape layers',
    icon: '🎀',
    defaultPageColor: '#FFF3F6',
    paperStyle: 'scrapbook',
    accentColor: '#DF7A97',
    defaultCategory: 'Memories',
    suggestedPrompts: ['feeling', 'madeMeSmile', 'wantToRemember', 'gratefulFor'],
  },
  {
    id: 'minimal',
    name: 'Minimal Journal',
    tagline: 'Clean, airy ivory canvas for calm reflection',
    icon: '🕊️',
    defaultPageColor: '#FAF9F6',
    paperStyle: 'minimal',
    accentColor: '#8B796E',
    defaultCategory: 'Self-Reflection',
    suggestedPrompts: ['feeling', 'learned', 'proudOf'],
  },
  {
    id: 'photo-diary',
    name: 'Photo Diary',
    tagline: 'Polaroid frames & image-focused visual storytelling',
    icon: '📸',
    defaultPageColor: '#FFF9F4',
    paperStyle: 'polaroid',
    accentColor: '#D6847C',
    defaultCategory: 'Memories',
    suggestedPrompts: ['happened', 'madeMeSmile', 'wantToRemember'],
  },
  {
    id: 'gratitude',
    name: 'Gratitude Journal',
    tagline: 'Warm floral paper centered on appreciation',
    icon: '🌷',
    defaultPageColor: '#FFF8F2',
    paperStyle: 'gratitude',
    accentColor: '#D47B8E',
    defaultCategory: 'Gratitude',
    suggestedPrompts: ['gratefulFor', 'madeMeSmile', 'proudOf'],
  },
  {
    id: 'brain-dump',
    name: 'Brain Dump',
    tagline: 'Dotted grid page for unfiltered, free-flowing thoughts',
    icon: '💭',
    defaultPageColor: '#FBF9FF',
    paperStyle: 'dotted',
    accentColor: '#9B89B3',
    defaultCategory: 'Self-Reflection',
    suggestedPrompts: ['feeling', 'challengedMe'],
  },
  {
    id: 'weekly-reflection',
    name: 'Weekly Reflection',
    tagline: 'Structured grid check-in for gentle weekly recaps',
    icon: '🗓️',
    defaultPageColor: '#F7FAF7',
    paperStyle: 'grid',
    accentColor: '#6C9A7F',
    defaultCategory: 'Growth',
    suggestedPrompts: ['proudOf', 'challengedMe', 'learned', 'gratefulFor'],
  },
  {
    id: 'travel',
    name: 'Travel Memories',
    tagline: 'Vintage postcard accents for places & adventures',
    icon: '✈️',
    defaultPageColor: '#FBF6EE',
    paperStyle: 'postcard',
    accentColor: '#A67B5B',
    defaultCategory: 'Travel',
    suggestedPrompts: ['happened', 'wantToRemember', 'madeMeSmile'],
  },
  {
    id: 'letter',
    name: 'Letter to Myself',
    tagline: 'Soft stationery paper for heartfelt personal letters',
    icon: '💌',
    defaultPageColor: '#FFF5F7',
    paperStyle: 'letter',
    accentColor: '#C96E83',
    defaultCategory: 'Letters',
    suggestedPrompts: ['feeling', 'proudOf', 'futureSelfNote'],
  },
  {
    id: 'little-moments',
    name: 'My Little Moments',
    tagline: 'Snapshot keepsake cards for short, sweet memories',
    icon: '🍓',
    defaultPageColor: '#FFFDF5',
    paperStyle: 'cards',
    accentColor: '#E07A7A',
    defaultCategory: 'Daily Life',
    suggestedPrompts: ['madeMeSmile', 'wantToRemember'],
  },
];

export const TEMPLATE_MAP: Record<TemplateId, TemplateDefinition> = TEMPLATES.reduce(
  (acc, t) => {
    acc[t.id] = t;
    return acc;
  },
  {} as Record<TemplateId, TemplateDefinition>
);

export const ENTRY_CATEGORIES: EntryCategory[] = [
  'Daily Life',
  'Self-Reflection',
  'Memories',
  'Gratitude',
  'Growth',
  'Travel',
  'Letters',
  'Creative',
];

export const MEMORY_CATEGORIES: { id: MemoryCategory; label: string; emoji: string; color: string }[] = [
  { id: 'photo', label: 'Photographs', emoji: '📸', color: '#E88FA5' },
  { id: 'screenshot', label: 'Screenshots', emoji: '📱', color: '#8FA9C9' },
  { id: 'outfit', label: 'Favourite Outfits', emoji: '👗', color: '#DF85A5' },
  { id: 'college', label: 'College Memories', emoji: '🎓', color: '#82A68F' },
  { id: 'achievement', label: 'Achievements', emoji: '🏆', color: '#78A889' },
  { id: 'conversation', label: 'Conversations', emoji: '💬', color: '#8A9CC4' },
  { id: 'ticket', label: 'Tickets & Receipts', emoji: '🎟️', color: '#C9986B' },
  { id: 'moment', label: 'Everyday Moments', emoji: '🌸', color: '#E07B93' },
  { id: 'voice', label: 'Voice Recordings', emoji: '🎙️', color: '#A586BF' },
  { id: 'milestone', label: 'Milestones', emoji: '🌟', color: '#C9965B' },
  { id: 'song', label: 'Favourite Songs', emoji: '🎧', color: '#A38BC2' },
  { id: 'place', label: 'Places Visited', emoji: '🗺️', color: '#B3886B' },
  { id: 'special-day', label: 'Special Days', emoji: '🎀', color: '#D47B8E' },
  { id: 'birthday', label: 'Birthdays', emoji: '🎂', color: '#E59A6C' },
];

export const OPEN_WHEN_TEMPLATES: {
  title: string;
  conditionPrompt: string;
  starterBody: string;
  envelopeStyle: 'blush' | 'cream' | 'lavender' | 'sage' | 'vintage';
}[] = [
  {
    title: 'Open when you feel lost',
    conditionPrompt: 'When everything feels blurry or uncertain',
    starterBody: 'Hey sweet soul,\n\nYou do not have to see the whole staircase right now. Remember how many times you figured things out even when you had no map at all...',
    envelopeStyle: 'lavender',
  },
  {
    title: 'Open when you achieve something',
    conditionPrompt: 'When you hit a milestone or proud moment',
    starterBody: 'LOOK AT YOU!! 🎉\n\nPlease do not rush past this win. Pause right now, smile, and let yourself feel genuinely proud of how hard you worked for this...',
    envelopeStyle: 'blush',
  },
  {
    title: 'Open when you miss someone',
    conditionPrompt: 'When your heart aches for someone far away',
    starterBody: 'Missing someone means you have loved deeply, and that is a tender superpower...',
    envelopeStyle: 'cream',
  },
  {
    title: 'Open when you feel proud of yourself',
    conditionPrompt: 'When you recognize your own growth',
    starterBody: 'I knew you had it in you. Write down what just happened so we never forget this feeling...',
    envelopeStyle: 'sage',
  },
  {
    title: 'Open when you are scared',
    conditionPrompt: 'Right before something brave or unfamiliar',
    starterBody: 'Your hands might be shaking, and that just means you care. Take three slow breaths—you have survived 100% of your scary days...',
    envelopeStyle: 'blush',
  },
  {
    title: 'Open when you need courage',
    conditionPrompt: 'When you need a gentle push forward',
    starterBody: 'You are allowed to be terrified and still take the step gently...',
    envelopeStyle: 'vintage',
  },
  {
    title: 'Open when you forget how far you’ve come',
    conditionPrompt: 'When progress feels invisible',
    starterBody: 'Compare yourself only to who you were a year ago—look at everything you have quietly outgrown and healed from...',
    envelopeStyle: 'cream',
  },
];

export const DREAM_SECTIONS: { id: DreamSectionId; label: string; emoji: string; prompt: string }[] = [
  { id: 'places', label: 'Places I Want to Visit', emoji: '✈️', prompt: 'Cities, cafes, mountains, or quiet beaches...' },
  { id: 'lifestyle', label: 'My Dream Lifestyle', emoji: '🏡', prompt: 'Morning routines, home vibes, pace of life...' },
  { id: 'experiences', label: 'Things I Want to Experience', emoji: '🎡', prompt: 'Concerts, stargazing, pottery class...' },
  { id: 'career', label: 'Career Dreams', emoji: '💼', prompt: 'Projects, roles, skills, creative impact...' },
  { id: 'personal-goals', label: 'Personal Goals', emoji: '🌷', prompt: 'Habits, health, boundaries, self-growth...' },
  { id: 'bucket-list', label: 'My Bucket List', emoji: '✨', prompt: 'Once-in-a-lifetime wishes & adventures...' },
  { id: 'to-buy', label: 'Things I Want to Buy', emoji: '🛍️', prompt: 'Film camera, cozy chair, dream bag...' },
  { id: 'to-have', label: 'Experiences I Want to Have', emoji: '🌙', prompt: 'Feelings, friendships, creative seasons...' },
];

export const MEMORY_STAMPS: { id: string; title: string; subtitle: string; stickerId: string }[] = [
  { id: 'first-page', title: 'First Chapter', subtitle: 'Wrote your first diary page', stickerId: 'bow' },
  { id: 'voice-keeper', title: 'Voice Keeper', subtitle: 'Saved a voice diary recording', stickerId: 'smiley' },
  { id: 'museum-curator', title: 'Little Curator', subtitle: 'Saved 5 memories in the Museum', stickerId: 'stamp' },
  { id: 'time-traveler', title: 'Time Traveler', subtitle: 'Sealed a Future Me letter or Time Capsule', stickerId: 'letter' },
  { id: 'dream-weaver', title: 'Dream Weaver', subtitle: 'Added dreams to Dream Corner or Vision Board', stickerId: 'sparkle' },
  { id: 'soundtrack-soul', title: 'Music Soul', subtitle: 'Added a song to Soundtrack of My Life', stickerId: 'star' },
  { id: 'gratitude-bloom', title: 'Warm Heart', subtitle: 'Saved a Gratitude Journal card', stickerId: 'blossom' },
  { id: 'scrapbook-artist', title: 'Paper Artist', subtitle: 'Created a custom Scrapbook page', stickerId: 'butterfly' },
];

export const GOAL_CATEGORIES: { id: GoalCategory; label: string; emoji: string }[] = [
  { id: 'short-term', label: 'Short-Term', emoji: '🌱' },
  { id: 'long-term', label: 'Long-Term', emoji: '🌳' },
  { id: 'academic', label: 'Academic', emoji: '📚' },
  { id: 'personal', label: 'Personal', emoji: '💖' },
  { id: 'career', label: 'Career', emoji: '💼' },
  { id: 'bucket-list', label: 'Bucket List', emoji: '✨' },
];

export interface StickerDef {
  id: string;
  label: string;
  category: 'coquette' | 'nature' | 'celestial' | 'cozy';
}

export const STICKERS: StickerDef[] = [
  { id: 'bow', label: 'Coquette Bow', category: 'coquette' },
  { id: 'heart', label: 'Blush Heart', category: 'coquette' },
  { id: 'letter', label: 'Love Letter', category: 'coquette' },
  { id: 'ribbon', label: 'Silk Ribbon', category: 'coquette' },
  { id: 'blossom', label: 'Cherry Blossom', category: 'nature' },
  { id: 'daisy', label: 'Daisy', category: 'nature' },
  { id: 'butterfly', label: 'Butterfly', category: 'nature' },
  { id: 'strawberry', label: 'Strawberry', category: 'nature' },
  { id: 'star', label: 'Golden Star', category: 'celestial' },
  { id: 'sparkle', label: 'Sparkles', category: 'celestial' },
  { id: 'cloud', label: 'Puffy Cloud', category: 'celestial' },
  { id: 'moon', label: 'Crescent Moon', category: 'celestial' },
  { id: 'smiley', label: 'Sweet Smiley', category: 'cozy' },
  { id: 'coffee', label: 'Iced Latte', category: 'cozy' },
  { id: 'stamp', label: 'Postage Stamp', category: 'cozy' },
  { id: 'cherries', label: 'Cherries', category: 'nature' },
];

export const WASHI_PATTERNS: { id: WashiPatternId; label: string; previewBg: string }[] = [
  { id: 'pink-gingham', label: 'Pink Gingham', previewBg: '#FADADD' },
  { id: 'blush-dots', label: 'Blush Polka', previewBg: '#F8D7E0' },
  { id: 'sage-stripes', label: 'Sage Stripes', previewBg: '#D8E8DC' },
  { id: 'lavender-stars', label: 'Lavender Stars', previewBg: '#E6DDF5' },
  { id: 'cream-floral', label: 'Cream Floral', previewBg: '#FAF0E1' },
  { id: 'kraft-tape', label: 'Kraft Paper', previewBg: '#E6D3B8' },
  { id: 'coquette-bows', label: 'Coquette Lace', previewBg: '#FCE8EE' },
];

export const PAGE_COLORS = [
  { label: 'Ivory Cream', value: '#FFFDF8' },
  { label: 'Blush Pink', value: '#FFF3F6' },
  { label: 'Baby Rose', value: '#FDECF0' },
  { label: 'Warm Parchment', value: '#FAF3E7' },
  { label: 'Sage Mist', value: '#F3F8F4' },
  { label: 'Lavender Milk', value: '#F7F3FC' },
  { label: 'Sky Pastel', value: '#F2F7FC' },
  { label: 'Peach Cream', value: '#FFF5EE' },
];

export const BUILT_IN_THEMES: ThemePalette[] = [
  {
    id: 'pink-princess',
    name: 'Pink Princess',
    description: 'Soft blush pink, rose accents & cream notebook paper',
    light: {
      bgPage: '#FDF3F6',
      bgCard: '#FFFDFB',
      bgCardAlt: '#FCEBF0',
      bgSidebar: '#FBF0F4',
      accent: '#D96B8A',
      accentHover: '#C55777',
      accentSoft: '#FADCE5',
      secondary: '#9C6B73',
      textMain: '#4A3138',
      textMuted: '#8B6B73',
      border: '#F0CFD9',
      paperLine: '#F5DFE6',
    },
    dark: {
      bgPage: '#21161A',
      bgCard: '#2B1D22',
      bgCardAlt: '#36232A',
      bgSidebar: '#26191E',
      accent: '#ED8BA7',
      accentHover: '#F5A3BA',
      accentSoft: '#492C36',
      secondary: '#D4A5B0',
      textMain: '#FAEEF2',
      textMuted: '#C7A6B0',
      border: '#4C313A',
      paperLine: '#3D272F',
    },
  },
  {
    id: 'coquette-dreams',
    name: 'Coquette Dreams',
    description: 'Silk bows, dusty rose, ivory lace & delicate borders',
    light: {
      bgPage: '#FAF4F4',
      bgCard: '#FFFFFF',
      bgCardAlt: '#F9ECEF',
      bgSidebar: '#FDF8F8',
      accent: '#C9687D',
      accentHover: '#B5556A',
      accentSoft: '#F6DCE2',
      secondary: '#8C6268',
      textMain: '#3F2A2E',
      textMuted: '#83676C',
      border: '#EAD1D6',
      paperLine: '#F2E0E4',
    },
    dark: {
      bgPage: '#1E1719',
      bgCard: '#281F22',
      bgCardAlt: '#33262A',
      bgSidebar: '#231A1D',
      accent: '#E38A9E',
      accentHover: '#EEA1B2',
      accentSoft: '#442B32',
      secondary: '#CFA6AE',
      textMain: '#F8EFF1',
      textMuted: '#BEA2A8',
      border: '#473338',
      paperLine: '#39282D',
    },
  },
  {
    id: 'vintage-diary',
    name: 'Vintage Diary',
    description: 'Warm parchment, muted espresso & postage stamp nostalgia',
    light: {
      bgPage: '#F5EDE1',
      bgCard: '#FCF8F0',
      bgCardAlt: '#EFE4D4',
      bgSidebar: '#F2E8D9',
      accent: '#A66E53',
      accentHover: '#8F5C43',
      accentSoft: '#EAD6C3',
      secondary: '#7A6355',
      textMain: '#3D2F26',
      textMuted: '#7B695D',
      border: '#DFCEBA',
      paperLine: '#EAE0D0',
    },
    dark: {
      bgPage: '#1D1814',
      bgCard: '#27201B',
      bgCardAlt: '#322922',
      bgSidebar: '#221C17',
      accent: '#CFA084',
      accentHover: '#DDB59D',
      accentSoft: '#423329',
      secondary: '#BFA999',
      textMain: '#F5ECE4',
      textMuted: '#B8A699',
      border: '#45382E',
      paperLine: '#362C24',
    },
  },
  {
    id: 'soft-academia',
    name: 'Soft Academia',
    description: 'Cream paper, warm cocoa, dusty sage & literary calm',
    light: {
      bgPage: '#F4F0EA',
      bgCard: '#FDFBF7',
      bgCardAlt: '#EAE4DA',
      bgSidebar: '#EFEAE1',
      accent: '#8D6757',
      accentHover: '#775546',
      accentSoft: '#E3D5CC',
      secondary: '#6D7A68',
      textMain: '#332B27',
      textMuted: '#72655E',
      border: '#DDD2C7',
      paperLine: '#E9E0D7',
    },
    dark: {
      bgPage: '#191715',
      bgCard: '#231F1C',
      bgCardAlt: '#2D2824',
      bgSidebar: '#1E1B18',
      accent: '#C49F8E',
      accentHover: '#D3B3A4',
      accentSoft: '#3C312B',
      secondary: '#A6B5A0',
      textMain: '#F2EDE8',
      textMuted: '#AFA49B',
      border: '#3F3732',
      paperLine: '#302A26',
    },
  },
  {
    id: 'pastel-paradise',
    name: 'Pastel Paradise',
    description: 'Cotton candy pink, buttercream & dreamy baby blue',
    light: {
      bgPage: '#F6F4FC',
      bgCard: '#FFFFFF',
      bgCardAlt: '#FDEFF5',
      bgSidebar: '#F3F7FD',
      accent: '#E07A9F',
      accentHover: '#CC668B',
      accentSoft: '#FBE0EC',
      secondary: '#7C9CC4',
      textMain: '#3B3448',
      textMuted: '#7B738B',
      border: '#E5DCF0',
      paperLine: '#EDE7F6',
    },
    dark: {
      bgPage: '#181722',
      bgCard: '#22202E',
      bgCardAlt: '#2B2839',
      bgSidebar: '#1D1B28',
      accent: '#F096B8',
      accentHover: '#F5ACC7',
      accentSoft: '#422B3C',
      secondary: '#9BB9DF',
      textMain: '#F3F0FA',
      textMuted: '#B2ABC4',
      border: '#3A364C',
      paperLine: '#2E2B3E',
    },
  },
  {
    id: 'cottagecore',
    name: 'Cottagecore',
    description: 'Meadow sage, strawberry blush & sun-warmed linen',
    light: {
      bgPage: '#F2F5EE',
      bgCard: '#FCFDF9',
      bgCardAlt: '#E8EFE3',
      bgSidebar: '#EDF2E7',
      accent: '#739879',
      accentHover: '#5E8264',
      accentSoft: '#DAE8DC',
      secondary: '#C77E7E',
      textMain: '#2F3A30',
      textMuted: '#687769',
      border: '#D2DFCF',
      paperLine: '#E3ECE1',
    },
    dark: {
      bgPage: '#151B16',
      bgCard: '#1E2620',
      bgCardAlt: '#263129',
      bgSidebar: '#19201B',
      accent: '#97BF9E',
      accentHover: '#ABD0B1',
      accentSoft: '#2B3B2E',
      secondary: '#DE9D9D',
      textMain: '#EDF3EE',
      textMuted: '#A5B6A7',
      border: '#354438',
      paperLine: '#28342A',
    },
  },
  {
    id: 'minimal-cream',
    name: 'Minimal Cream',
    description: 'Editorial ivory, taupe warmth & calm clarity',
    light: {
      bgPage: '#F8F6F2',
      bgCard: '#FFFFFF',
      bgCardAlt: '#F1EDE6',
      bgSidebar: '#F5F2EC',
      accent: '#9E7B6B',
      accentHover: '#876657',
      accentSoft: '#ECE2DC',
      secondary: '#857E77',
      textMain: '#2E2B28',
      textMuted: '#78716A',
      border: '#E5DFD6',
      paperLine: '#EFEAE2',
    },
    dark: {
      bgPage: '#181715',
      bgCard: '#21201D',
      bgCardAlt: '#2A2825',
      bgSidebar: '#1C1B19',
      accent: '#C4A292',
      accentHover: '#D4B5A7',
      accentSoft: '#39302C',
      secondary: '#A69F98',
      textMain: '#F4F1ED',
      textMuted: '#ACA59E',
      border: '#383530',
      paperLine: '#2C2A26',
    },
  },
  {
    id: 'lavender-dreams',
    name: 'Lavender Dreams',
    description: 'Soft lilac mist, periwinkle & twilight journal paper',
    light: {
      bgPage: '#F5F1FA',
      bgCard: '#FDFCFF',
      bgCardAlt: '#ECE5F7',
      bgSidebar: '#F1EBF9',
      accent: '#9A78C4',
      accentHover: '#8462AF',
      accentSoft: '#E6DAF5',
      secondary: '#C97B9C',
      textMain: '#362D45',
      textMuted: '#756A8A',
      border: '#DFD3EE',
      paperLine: '#EAE1F5',
    },
    dark: {
      bgPage: '#181521',
      bgCard: '#221E2E',
      bgCardAlt: '#2C263B',
      bgSidebar: '#1D1927',
      accent: '#B79BE0',
      accentHover: '#C8B0EB',
      accentSoft: '#382D4C',
      secondary: '#DF99B7',
      textMain: '#F4EFFB',
      textMuted: '#B2A8C7',
      border: '#3C344F',
      paperLine: '#2D273D',
    },
  },
];

export const DAILY_QUOTES: { quote: string; author: string }[] = [
  { quote: 'Write what should not be forgotten.', author: 'Isabel Allende' },
  { quote: 'Enjoy the little things, for one day you may look back and realize they were the big things.', author: 'Robert Brault' },
  { quote: 'You are allowed to be both a masterpiece and a work in progress simultaneously.', author: 'Sophia Bush' },
  { quote: 'Almost everything will work again if you unplug it for a few minutes, including you.', author: 'Anne Lamott' },
  { quote: 'Keep some room in your heart for the unimaginable.', author: 'Mary Oliver' },
  { quote: 'Be gentle with yourself. You are doing the best you can.', author: 'Gentle Reminder' },
  { quote: 'What a wonderful thought it is that some of the best days of our lives haven’t even happened yet.', author: 'Anne Frank' },
  { quote: 'To pay attention, this is our endless and proper work.', author: 'Mary Oliver' },
  { quote: 'Small steps in the right direction can turn out to be the biggest step of your life.', author: 'Naeem Callaway' },
  { quote: 'Nothing is wasted when you notice it with love.', author: 'Dear Diary' },
];

export const DEFAULT_AFFIRMATIONS: string[] = [
  'I am allowed to grow at my own gentle pace.',
  'My feelings are valid, and I can hold space for them with kindness.',
  'Small moments of joy are finding me today.',
  'I am proud of how far I have come, even on quiet days.',
  'I deserve softness, rest, and things that make my heart feel light.',
  'I trust myself to figure things out one step at a time.',
  'My little corner of the world is safe, cozy, and mine.',
];

export const DEFAULT_PREFERENCES: UserPreferences = {
  userName: 'Bestie',
  diaryTitle: 'Dear Diary',
  welcomeSubtitle: 'A little space for everything that makes you, YOU.',
  favoriteColor: '#D96B8A',
  avatarUrl: '',
  themeId: 'pink-princess',
  darkMode: false,
  customBackgroundColor: '',
  customPageColor: '',
  bodyFont: 'Quicksand',
  handwrittenFont: 'Caveat',
  fontSize: 15,
  cardStyle: 'scrapbook',
  sidebarStyle: 'paper',
  showStickers: true,
  showDoodles: true,
  defaultTemplate: 'pink-scrapbook',
  reminderEnabled: true,
  reminderTime: '20:30',
  lastReminderDismissedDate: '',
  customThemes: [],
};

export function createDemoData(todayStr: string) {
  const daysAgo = (n: number) => {
    const d = new Date(todayStr + 'T12:00:00');
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  };
  const weekday = (dateStr: string) =>
    new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' });

  const nowIso = new Date().toISOString();

  const entries: JournalEntry[] = [
    {
      id: 'demo-entry-1',
      title: 'Iced Matcha, Pink Skies & Soft Beginnings',
      date: todayStr,
      dayOfWeek: weekday(todayStr),
      mood: 'peaceful',
      weather: 'Golden sunset, 22°C',
      location: 'My cozy desk',
      tags: ['slow-living', 'cozy', 'evening'],
      category: 'Daily Life',
      template: 'pink-scrapbook',
      pageColor: '#FFF3F6',
      prompts: {
        feeling: 'Soft, grounded, and quietly hopeful about this week.',
        happened: 'Made an iced vanilla matcha in my favorite glass, organized my desk, and listened to acoustic playlists while the sky turned cotton-candy pink.',
        madeMeSmile: 'A random stray cat stretching in the sunbeam outside my window.',
        challengedMe: 'My brain felt a little scattered in the afternoon, so I took a 15-minute screen break.',
        gratefulFor: 'Warm light, good music, and having a calm corner to unwind.',
        learned: 'Slowing down actually helps me finish things with more care.',
        proudOf: 'Drinking plenty of water and speaking kindly to myself today.',
        wantToRemember: 'How peaceful this exact evening feels right now.',
        futureSelfNote: 'I hope you still romanticize the tiny routines that keep you grounded.',
      },
      contentHtml:
        '<p>Today did not have any giant milestones, and honestly? That was my favorite part. Sometimes the best chapters are just warm drinks, tidy corners, and letting yourself breathe without rushing to the next checkbox.</p><p>Note to self: keep protecting your quiet mornings. 🌸</p>',
      handwrittenNote: 'romanticize the little moments ♡',
      photos: [],
      stickers: [
        { id: 'ds-1', stickerId: 'bow', x: 88, y: 12, rotation: 10, scale: 1 },
        { id: 'ds-2', stickerId: 'sparkle', x: 10, y: 18, rotation: -8, scale: 0.9 },
      ],
      washiTapes: [
        { id: 'dw-1', pattern: 'pink-gingham', position: 'top-left', rotation: -6 },
        { id: 'dw-2', pattern: 'coquette-bows', position: 'top-right', rotation: 5 },
      ],
      isFavorite: true,
      isPinned: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-entry-2',
      title: 'Rainy Afternoon Reflections',
      date: daysAgo(2),
      dayOfWeek: weekday(daysAgo(2)),
      mood: 'grateful',
      weather: 'Gentle rain',
      location: 'Bedroom window',
      tags: ['rainy-day', 'gratitude', 'reflection'],
      category: 'Gratitude',
      template: 'classic',
      pageColor: '#FFFDF8',
      prompts: {
        feeling: 'A tiny bit sleepy, mostly cozy and appreciative.',
        happened: 'Stayed indoors while it drizzled, baked cinnamon toast, and called a friend for an hour.',
        madeMeSmile: 'Laughing until my cheeks hurt over old inside jokes.',
        challengedMe: '',
        gratefulFor: 'Friends who feel like sunshine even on cloudy afternoons.',
        learned: 'Reaching out first is always worth it.',
        proudOf: 'Letting myself rest without guilt.',
        wantToRemember: 'The sound of raindrops tapping on the windowsill.',
        futureSelfNote: '',
      },
      contentHtml:
        '<p>Rainy days always make me nostalgic in the sweetest way. Putting on fuzzy socks and just talking with someone who truly gets you fixes almost anything.</p>',
      handwrittenNote: 'rain + tea + good friends = magic',
      photos: [],
      stickers: [{ id: 'ds-3', stickerId: 'cloud', x: 86, y: 14, rotation: -4, scale: 1 }],
      washiTapes: [{ id: 'dw-3', pattern: 'sage-stripes', position: 'top-center', rotation: 1 }],
      isFavorite: false,
      isPinned: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-entry-3',
      title: 'A Little Brain Dump Before Bed',
      date: daysAgo(4),
      dayOfWeek: weekday(daysAgo(4)),
      mood: 'overwhelmed',
      weather: 'Breezy night',
      location: 'Home',
      tags: ['brain-dump', 'reset'],
      category: 'Self-Reflection',
      template: 'brain-dump',
      pageColor: '#FBF9FF',
      prompts: {
        feeling: 'A bit tangled up with too many tabs open in my head.',
        happened: 'Busy day with lots of little errands.',
        madeMeSmile: 'Finally getting into fresh bedsheets.',
        challengedMe: 'Trying to do five things at once instead of one thing gently.',
        gratefulFor: 'Fresh sheets and tomorrow being a clean slate.',
        learned: 'Writing worries down shrinks them down to size.',
        proudOf: 'Closing my laptop when I needed to.',
        wantToRemember: '',
        futureSelfNote: 'Breathe. Everything got sorted out, didn’t it?',
      },
      contentHtml:
        '<p>Putting everything onto paper so my pillow doesn’t have to carry it tonight. Tomorrow I only need to pick two priorities and take them one by one.</p>',
      handwrittenNote: 'one thing at a time ✨',
      photos: [],
      stickers: [{ id: 'ds-4', stickerId: 'moon', x: 88, y: 15, rotation: 8, scale: 1 }],
      washiTapes: [{ id: 'dw-4', pattern: 'lavender-stars', position: 'top-left', rotation: -5 }],
      isFavorite: false,
      isPinned: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const moodLogs: MoodLog[] = [
    { id: 'dm-1', date: todayStr, mood: 'peaceful', note: 'Golden hour walk and matcha', intensity: 4, createdAt: nowIso },
    { id: 'dm-2', date: daysAgo(1), mood: 'happy', note: 'Finished my reading chapter!', intensity: 5, createdAt: nowIso },
    { id: 'dm-3', date: daysAgo(2), mood: 'grateful', note: 'Long phone call with my bestie', intensity: 4, createdAt: nowIso },
    { id: 'dm-4', date: daysAgo(3), mood: 'tired', note: 'Needed an early cozy bedtime', intensity: 3, createdAt: nowIso },
    { id: 'dm-5', date: daysAgo(4), mood: 'overwhelmed', note: 'Too many errands, feeling better after journaling', intensity: 3, createdAt: nowIso },
    { id: 'dm-6', date: daysAgo(5), mood: 'motivated', note: 'Tidy desk, clear mind', intensity: 4, createdAt: nowIso },
  ];

  const gratitudes: GratitudeEntry[] = [
    {
      id: 'dg-1',
      date: todayStr,
      threeThings: ['Warm morning sunlight on my blanket', 'My favorite playlist on shuffle', 'A quiet hour to read'],
      someoneSpecial: 'My friend who sent a cute meme just to check in',
      somethingBeautiful: 'Pastel pink clouds right before dusk',
      selfAppreciation: 'I listened to my energy instead of forcing hustle today',
      createdAt: nowIso,
    },
    {
      id: 'dg-2',
      date: daysAgo(2),
      threeThings: ['Cinnamon toast while it rained', 'Cozy socks', 'Good laughter'],
      someoneSpecial: 'Mom checking if I had eaten dinner',
      somethingBeautiful: 'Raindrops shimmering on green leaves',
      selfAppreciation: 'I let myself rest guilt-free',
      createdAt: nowIso,
    },
  ];

  const memories: MemoryItem[] = [
    {
      id: 'dmem-1',
      title: 'Golden Hour Bakery Walk',
      date: daysAgo(3),
      description: 'Picked up warm strawberry pastries and walked home under fairy lights while listening to Laufey.',
      photos: [],
      tags: ['bakery', 'autumn-vibes', 'sweet'],
      category: 'moment',
      isPinned: true,
      songTitle: 'From The Start — Laufey',
      location: 'Corner Patisserie',
      createdAt: nowIso,
    },
    {
      id: 'dmem-2',
      title: 'Finished My 10th Book of the Year!',
      date: daysAgo(8),
      description: 'Curled up with tea and turned the final page. Writing down the quotes I loved most so I never forget how it made me feel.',
      photos: [],
      tags: ['reading', 'milestone'],
      category: 'achievement',
      isPinned: false,
      createdAt: nowIso,
    },
  ];

  const habits: Habit[] = [
    {
      id: 'dh-1',
      name: 'Drink 6 glasses of water',
      icon: '💧',
      color: '#7BA9C4',
      targetPerWeek: 7,
      completedDates: [todayStr, daysAgo(1), daysAgo(2), daysAgo(4)],
      createdAt: nowIso,
    },
    {
      id: 'dh-2',
      name: '10 mins cozy reading',
      icon: '📖',
      color: '#D96B8A',
      targetPerWeek: 5,
      completedDates: [todayStr, daysAgo(1), daysAgo(3)],
      createdAt: nowIso,
    },
    {
      id: 'dh-3',
      name: 'Evening skincare & wind-down',
      icon: '🌷',
      color: '#9A78C4',
      targetPerWeek: 6,
      completedDates: [daysAgo(1), daysAgo(2), daysAgo(3), daysAgo(4)],
      createdAt: nowIso,
    },
  ];

  const goals: GoalItem[] = [
    {
      id: 'dgoal-1',
      title: 'Keep a cozy weekly scrapbook habit',
      description: 'No pressure for daily perfection—just capturing sweet moments every week.',
      category: 'personal',
      completed: false,
      createdAt: nowIso,
    },
    {
      id: 'dgoal-2',
      title: 'Visit a botanical garden with a film camera',
      description: 'Take slow photos of flowers and write a travel memory page.',
      category: 'bucket-list',
      completed: false,
      createdAt: nowIso,
    },
  ];

  const affirmations: AffirmationItem[] = DEFAULT_AFFIRMATIONS.map((text, idx) => ({
    id: `daff-${idx}`,
    text,
    isFavorite: idx < 2,
    isCustom: false,
    createdAt: nowIso,
  }));

  const wins: DailyWin[] = [
    { id: 'dwin-1', date: todayStr, text: 'Cleared my desk and lit a vanilla candle ✨', createdAt: nowIso },
    { id: 'dwin-2', date: daysAgo(1), text: 'Answered that message I was putting off!', createdAt: nowIso },
  ];

  const letters: FutureLetter[] = [
    {
      id: 'dlet-1',
      title: 'To Me, One Month From Today',
      body: 'Hey love,\n\nI hope you are being kind to yourself right now. Remember how worried you were about getting everything perfect? Look how gently you kept going anyway. Treat yourself to something sweet today—you earned it.\n\nWith love,\nPast You 💌',
      writtenDate: daysAgo(10),
      openDate: todayStr,
      mood: 'loved',
      createdAt: nowIso,
    },
  ];

  const littleThings: LittleThing[] = [
    { id: 'dlt-1', text: 'Pink clouds at 5:45 PM 🌸', date: todayStr, color: '#FFF0F4', rotation: -2, createdAt: nowIso },
    { id: 'dlt-2', text: 'Freshly brewed vanilla oat latte', date: daysAgo(1), color: '#FFF9EC', rotation: 2, createdAt: nowIso },
    { id: 'dlt-3', text: 'Cat purring next to my laptop', date: daysAgo(2), color: '#F2F7F2', rotation: -1.5, createdAt: nowIso },
  ];

  const littleGoals: LittleGoal[] = [
    { id: 'dlg-1', date: todayStr, text: 'Write 3 things I’m grateful for', completed: true, createdAt: nowIso },
    { id: 'dlg-2', date: todayStr, text: 'Stretch shoulders & drink water', completed: false, createdAt: nowIso },
    { id: 'dlg-3', date: todayStr, text: 'Screen-free 20 mins before bed', completed: false, createdAt: nowIso },
  ];

  const scrapbooks: ScrapbookPage[] = [
    {
      id: 'dscrap-1',
      title: 'Cozy Pink Moodboard',
      backgroundColor: '#FFF4F7',
      pattern: 'dots',
      elements: [
        { id: 'el-1', type: 'tape', x: 70, y: 35, width: 140, height: 34, rotation: -12, zIndex: 2, tapePattern: 'pink-gingham' },
        {
          id: 'el-2',
          type: 'text',
          x: 110,
          y: 90,
          width: 340,
          height: 90,
          rotation: -2,
          zIndex: 3,
          text: 'little moments I love ♡',
          fontFamily: 'script',
          fontSize: 34,
          textColor: '#9C4D63',
          bgColor: '#FFFDF9',
        },
        { id: 'el-3', type: 'sticker', x: 420, y: 65, width: 90, height: 90, rotation: 12, zIndex: 4, stickerId: 'bow' },
        { id: 'el-4', type: 'sticker', x: 75, y: 230, width: 85, height: 85, rotation: -10, zIndex: 4, stickerId: 'strawberry' },
        { id: 'el-5', type: 'sticker', x: 350, y: 240, width: 90, height: 90, rotation: 8, zIndex: 4, stickerId: 'coffee' },
        {
          id: 'el-6',
          type: 'text',
          x: 175,
          y: 235,
          width: 200,
          height: 110,
          rotation: 3,
          zIndex: 2,
          text: 'soft mornings,\niced matcha,\n& pink skies',
          fontFamily: 'hand',
          fontSize: 22,
          textColor: '#5B3E45',
          bgColor: '#FCE8EE',
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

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
    littleThings,
    littleGoals,
    scrapbooks,
  };
}
