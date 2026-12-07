import { MOOD_MAP } from '../data/constants';
import type { JournalEntry, MoodId } from '../types/diary';
import { stripHtml } from './imageUtils';

export interface CompanionSuggestions {
  titleIdeas: string[];
  writingPrompts: string[];
  organizedThoughts: { label: string; points: string[] }[];
  reflectionQuestions: string[];
  affirmation: string;
}

const MOOD_AFFIRMATIONS: Record<MoodId, string> = {
  happy: 'Let yourself enjoy this lightness without waiting for the next thing to worry about.',
  peaceful: 'You created this calm pocket for yourself. Notice how safe and steady it feels.',
  excited: 'Your curiosity is a compass—follow what makes you feel alive.',
  grateful: 'When you notice the small good things, your whole life feels richer.',
  loved: 'You deserve warmth that feels effortless and steady.',
  motivated: 'Gentle momentum lasts longer than burnout. One kind step at a time.',
  anxious: 'Your nervous system is just trying to protect you. Drop your shoulders and take one slow breath.',
  sad: 'Sadness is not a flaw—it is tenderness looking for comfort. Be extra soft with yourself.',
  tired: 'Rest is productive for your soul. You do not need to earn a quiet evening.',
  overwhelmed: 'You do not have to solve the whole month tonight. Only the next tiny step matters.',
  confused: 'Uncertain seasons are where clarity quietly grows underneath the surface.',
  neutral: 'Quiet, ordinary days are the gentle glue holding your story together.',
};

export function generateGentleCompanionSuggestions(
  rawHtml: string,
  mood: MoodId,
  tags: string[]
): CompanionSuggestions {
  const plain = stripHtml(rawHtml);
  const sentences = plain
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4);

  const words = plain
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 4 && !['today', 'about', 'there', 'their', 'would', 'could', 'really', 'thing', 'things', 'because'].includes(w));

  const topWord = words[0];
  const moodLabel = MOOD_MAP[mood]?.label || 'Quiet';

  const titleIdeas = [
    `${moodLabel} Notes on a ${new Date().toLocaleDateString('en-US', { weekday: 'long' })}`,
    topWord ? `A Little Page About ${topWord[0].toUpperCase() + topWord.slice(1)}` : 'Little Moments Worth Keeping',
    tags[0] ? `${tags[0][0].toUpperCase() + tags[0].slice(1)} & Soft Thoughts` : 'Between Yesterday and Tomorrow',
  ];

  const writingPrompts = [
    'What tiny sensory detail (a sound, scent, or color) stood out most today?',
    'If a close friend felt exactly like you do right now, what gentle thing would you tell them?',
    'What is one small weight you can set down before going to sleep tonight?',
  ];

  const feelings = sentences.filter((s) => /feel|felt|heart|happy|sad|tired|calm|anxious|grateful|love/i.test(s));
  const moments = sentences.filter((s) => !feelings.includes(s)).slice(0, 3);

  const organizedThoughts: { label: string; points: string[] }[] = [];
  if (feelings.length > 0) {
    organizedThoughts.push({ label: 'Emotional Check-In', points: feelings.slice(0, 3) });
  }
  if (moments.length > 0) {
    organizedThoughts.push({ label: 'Moments & Threads', points: moments });
  }

  const reflectionQuestions = [
    `What helped you carry this "${moodLabel.toLowerCase()}" feeling today?`,
    'Is there a tiny win from today you haven’t given yourself credit for yet?',
    'What would make tomorrow feel 5% gentler?',
  ];

  return {
    titleIdeas,
    writingPrompts,
    organizedThoughts,
    reflectionQuestions,
    affirmation: MOOD_AFFIRMATIONS[mood] || MOOD_AFFIRMATIONS.neutral,
  };
}

export function generateOptionalMonthlySummary(entries: JournalEntry[], monthLabel: string): string {
  if (entries.length === 0) {
    return `No written entries yet for ${monthLabel}. Whenever you feel ready, even a single sentence becomes part of your story.`;
  }
  const moodCounts: Partial<Record<MoodId, number>> = {};
  const tagCounts: Record<string, number> = {};
  for (const e of entries) {
    moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1;
    for (const t of e.tags) tagCounts[t] = (tagCounts[t] || 0) + 1;
  }
  const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] as MoodId | undefined;
  const topTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([t]) => `#${t}`);

  return `In ${monthLabel}, you wrote ${entries.length} ${entries.length === 1 ? 'page' : 'pages'}${
    topMood ? `, most often feeling ${MOOD_MAP[topMood].label.toLowerCase()} ${MOOD_MAP[topMood].emoji}` : ''
  }.${topTags.length > 0 ? ` Recurring themes included ${topTags.join(', ')}.` : ''} Every page you kept is a gentle gift to your future self.`;
}
