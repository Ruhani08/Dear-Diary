import React, { useMemo, useState } from 'react';
import { ArrowRight, Bell, Check, Mail, PenLine, Sparkles, X } from 'lucide-react';
import { DEFAULT_AFFIRMATIONS, MOOD_MAP, MOODS } from '../data/constants';
import { useDiary } from '../context/DiaryContext';
import type { MoodId } from '../types/diary';
import {
  formatReadableDate,
  formatShortDate,
  generateId,
  getTimeGreeting,
  getTodayDateStr,
} from '../utils/dateUtils';
import { stripHtml } from '../utils/imageUtils';
import { StickerGraphic, WashiTapeStrip } from '../components/common/Decorations';

export const HomePage: React.FC = () => {
  const {
    preferences,
    entries,
    moodLogs,
    memories,
    habits,
    affirmations,
    letters,
    timeCapsules,
    readyUnlockCount,
    startNewEntryForDate,
    openEntryById,
    setActivePage,
    setDiaryTab,
    setMemoriesTab,
    setMySpaceTab,
    saveMoodLog,
    toggleHabitDate,
    loadDemoScrapbook,
    showToast,
  } = useDiary();

  const [surpriseText, setSurpriseText] = useState<{ title: string; body: string } | null>(null);

  const todayStr = getTodayDateStr();
  const timeGreeting = getTimeGreeting();

  const dayIndex = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  }, []);

  const dailyAffirmation = useMemo(() => {
    const favs = affirmations.filter((a) => a.isFavorite);
    const pool =
      favs.length > 0
        ? favs.map((a) => a.text)
        : affirmations.length > 0
        ? affirmations.map((a) => a.text)
        : DEFAULT_AFFIRMATIONS;
    return pool[dayIndex % pool.length];
  }, [affirmations, dayIndex]);

  const todaysMood = useMemo(() => moodLogs.find((m) => m.date === todayStr), [moodLogs, todayStr]);
  const recentEntries = useMemo(() => entries.slice(0, 3), [entries]);

  const favoriteMemories = useMemo(() => {
    const pinned = memories.filter((m) => m.isPinned);
    const pool = pinned.length > 0 ? pinned : memories;
    return pool.slice(0, 3);
  }, [memories]);

  const todayHabitsDone = useMemo(
    () => habits.filter((h) => h.completedDates.includes(todayStr)).length,
    [habits, todayStr]
  );

  const handleQuickMood = async (moodId: MoodId) => {
    await saveMoodLog({
      id: todaysMood?.id || generateId('mood'),
      date: todayStr,
      mood: moodId,
      note: todaysMood?.note || '',
      intensity: todaysMood?.intensity || 4,
      createdAt: new Date().toISOString(),
    });
    showToast(`Logged today as ${MOOD_MAP[moodId].label} ${MOOD_MAP[moodId].emoji}`);
  };

  const isBrandNew = entries.length === 0 && memories.length === 0 && habits.length === 0;

  const readyLetter = useMemo(
    () => letters.find((l) => (l.status || 'sealed') === 'sealed' && l.openDate <= todayStr),
    [letters, todayStr]
  );
  const readyCapsule = useMemo(
    () => timeCapsules.find((c) => c.status === 'sealed' && c.unlockDate <= todayStr),
    [timeCapsules, todayStr]
  );

  const openSurpriseEnvelope = () => {
    const pool: { title: string; body: string }[] = [
      ...affirmations.map((a) => ({ title: 'A Gentle Affirmation 💖', body: a.text })),
      ...memories.filter((m) => !m.unlockDate).map((m) => ({ title: `Memory: ${m.title}`, body: m.description || formatReadableDate(m.date) })),
      ...letters.filter((l) => l.status === 'opened').map((l) => ({ title: `Past Letter: ${l.title}`, body: l.body })),
    ];
    if (pool.length === 0) {
      setSurpriseText({ title: 'Daily Whisper 🌸', body: dailyAffirmation });
    } else {
      setSurpriseText(pool[Math.floor(Math.random() * pool.length)]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      {/* Ready to Unlock Notification (Future Me / Time Capsule) */}
      {readyUnlockCount > 0 && (
        <div className="diary-card px-4 py-3 bg-[var(--accent-soft)]/70 border-[var(--accent)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
            <Bell className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span>
              {readyLetter
                ? `Your Future Me letter "${readyLetter.title}" is ready to open!`
                : readyCapsule
                ? `Your Time Capsule "${readyCapsule.title}" is ready to unlock!`
                : `You have ${readyUnlockCount} unlocked keepsake waiting!`}
            </span>
          </div>
          <button
            onClick={() => {
              if (readyLetter) {
                setDiaryTab('future-me');
                setActivePage('diary');
              } else {
                setMemoriesTab('capsules');
                setActivePage('memories');
              }
            }}
            className="px-3.5 py-1.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold"
          >
            Open Now
          </button>
        </div>
      )}

      {/* Minimal Welcoming Hero */}
      <section className="diary-card p-6 sm:p-8 relative overflow-hidden">
        {preferences.showStickers && (
          <WashiTapeStrip pattern="pink-gingham" rotation={-4} className="absolute -top-2 left-8" />
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pt-1">
          <div className="space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              {timeGreeting.emoji} {formatReadableDate(todayStr)}
            </div>
            <h1 className="font-hand text-4xl sm:text-5xl font-bold text-[var(--text-main)] leading-tight">
              {timeGreeting.greeting}, {preferences.userName || 'Bestie'}
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              {preferences.welcomeSubtitle || 'A quiet space for everything that makes you, YOU.'}
            </p>
          </div>

          <button
            onClick={() => startNewEntryForDate(todayStr)}
            className="px-6 py-3.5 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition flex items-center justify-center gap-2.5 shrink-0 cursor-pointer"
          >
            <PenLine className="w-5 h-5" />
            <span>Write Today&apos;s Entry</span>
          </button>
        </div>

        {/* Short Daily Affirmation + Subtle Surprise Envelope */}
        <div className="mt-6 pt-5 border-t border-[var(--border-color)]/70 flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--text-main)]">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span className="italic">&ldquo;{dailyAffirmation}&rdquo;</span>
          </div>
          <button
            type="button"
            onClick={openSurpriseEnvelope}
            className="px-3 py-1 rounded-full bg-[var(--accent-soft)]/70 hover:bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Mail className="w-3.5 h-3.5" /> Surprise Envelope
          </button>
        </div>
      </section>

      {surpriseText && (
        <div className="diary-card p-4 bg-[var(--bg-card-alt)]/75 border-dashed flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-[var(--accent)]">{surpriseText.title}</div>
            <p className="text-sm mt-1 whitespace-pre-line">{surpriseText.body}</p>
          </div>
          <button onClick={() => setSurpriseText(null)} className="p-1 text-[var(--text-muted)]">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Optional Sample Starter when completely empty */}
      {isBrandNew && (
        <div className="diary-card p-4 border-dashed flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-card-alt)]/40">
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Your pages are fresh and ready. Want to explore with a sample scrapbook first?
          </p>
          <button
            onClick={loadDemoScrapbook}
            className="px-4 py-2 rounded-xl border border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white text-xs font-bold transition"
          >
            Load Sample Scrapbook
          </button>
        </div>
      )}

      {/* Daily Mood Selector */}
      <section className="diary-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-hand text-2xl font-bold">How does today feel?</h2>
          {todaysMood && (
            <span className="text-xs font-bold text-[var(--accent)]">
              {MOOD_MAP[todaysMood.mood].emoji} {MOOD_MAP[todaysMood.mood].label}
            </span>
          )}
        </div>
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
          {MOODS.map((m) => {
            const active = todaysMood?.mood === m.id;
            return (
              <button
                key={m.id}
                onClick={() => handleQuickMood(m.id)}
                title={m.label}
                className={`py-2 px-1 rounded-xl border text-center transition flex flex-col items-center justify-center ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] scale-105'
                    : 'border-transparent hover:bg-[var(--bg-card-alt)]'
                }`}
              >
                <span className="text-xl leading-none">{m.emoji}</span>
                <span className="text-[9px] text-[var(--text-muted)] mt-1 truncate w-full">{m.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Journal Entries */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-hand text-3xl font-bold">Recent Journal Entries</h2>
          <button
            onClick={() => setActivePage('diary')}
            className="text-xs font-bold text-[var(--accent)] hover:underline flex items-center gap-1"
          >
            <span>Open Diary</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentEntries.length === 0 ? (
          <div className="diary-card p-6 text-center border-dashed">
            <p className="text-sm text-[var(--text-muted)]">
              No entries yet—tap <strong>Write Today&apos;s Entry</strong> above whenever a thought visits you.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentEntries.map((entry) => (
              <button
                key={entry.id}
                onClick={() => openEntryById(entry.id)}
                className="diary-card diary-card-hover p-4 text-left flex flex-col justify-between min-h-[140px]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-1">
                    <span>{formatShortDate(entry.date)}</span>
                    <span>{MOOD_MAP[entry.mood]?.emoji}</span>
                  </div>
                  <h3 className="font-hand text-2xl font-bold text-[var(--text-main)] line-clamp-1">
                    {entry.title || 'Untitled Page'}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] line-clamp-2 mt-1">
                    {stripHtml(entry.contentHtml) || entry.prompts.feeling || 'Open to read...'}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Bottom Row: Favourite Memories + Small Habit Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Favourite Memories */}
        <section className="diary-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-hand text-2xl font-bold">Favourite Memories</h2>
            <button
              onClick={() => {
                setMemoriesTab('museum');
                setActivePage('memories');
              }}
              className="text-xs font-bold text-[var(--accent)] hover:underline flex items-center gap-1"
            >
              <span>Museum</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {favoriteMemories.length === 0 ? (
            <div className="py-5 text-center text-xs text-[var(--text-muted)]">
              <StickerGraphic stickerId="stamp" size={32} className="mx-auto mb-1.5" />
              Save special moments &amp; photos in Memories ✨
            </div>
          ) : (
            <div className="space-y-2">
              {favoriteMemories.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setMemoriesTab('museum');
                    setActivePage('memories');
                  }}
                  className="w-full text-left p-3 rounded-xl bg-[var(--bg-page)]/50 border border-[var(--border-color)] hover:border-[var(--accent)] flex items-center gap-3 transition"
                >
                  {m.photos[0] ? (
                    <img src={m.photos[0]} alt={m.title} className="w-11 h-11 rounded-lg object-cover shrink-0" />
                  ) : (
                    <div className="w-11 h-11 rounded-lg bg-[var(--accent-soft)] flex items-center justify-center text-lg shrink-0">
                      📸
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-bold text-sm truncate">{m.title}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{formatShortDate(m.date)}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Small Habit Progress Preview */}
        <section className="diary-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-hand text-2xl font-bold">Today&apos;s Habits</h2>
            <button
              onClick={() => {
                setMySpaceTab('habits-goals');
                setActivePage('my-space');
              }}
              className="text-xs font-bold text-[var(--accent)] hover:underline flex items-center gap-1"
            >
              <span>{habits.length > 0 ? `${todayHabitsDone}/${habits.length} done` : 'My Space'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {habits.length === 0 ? (
            <div className="py-5 text-center text-xs text-[var(--text-muted)]">
              <StickerGraphic stickerId="daisy" size={32} className="mx-auto mb-1.5" />
              Add small gentle habits in My Space 🌱
            </div>
          ) : (
            <div className="space-y-2">
              {habits.slice(0, 4).map((h) => {
                const done = h.completedDates.includes(todayStr);
                return (
                  <button
                    key={h.id}
                    onClick={() => toggleHabitDate(h.id, todayStr)}
                    className="w-full p-2.5 rounded-xl bg-[var(--bg-page)]/50 border border-[var(--border-color)] hover:border-[var(--accent)] flex items-center justify-between transition"
                  >
                    <span className="text-sm font-semibold flex items-center gap-2 truncate">
                      <span>{h.icon}</span>
                      <span className={done ? 'line-through text-[var(--text-muted)]' : ''}>{h.name}</span>
                    </span>
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${
                        done ? 'bg-[var(--accent)] border-[var(--accent)] text-white' : 'border-[var(--border-color)]'
                      }`}
                    >
                      {done && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
