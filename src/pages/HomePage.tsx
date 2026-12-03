import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Calendar as CalendarIcon,
  Check,
  Flame,
  Heart,
  PenLine,
  Plus,
  Quote,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  DAILY_QUOTES,
  DEFAULT_AFFIRMATIONS,
  MOOD_MAP,
  MOODS,
  TEMPLATE_MAP,
} from '../data/constants';
import { useDiary } from '../context/DiaryContext';
import {
  formatReadableDate,
  formatShortDate,
  generateId,
  getMonthDaysGrid,
  getTimeGreeting,
  getTodayDateStr,
} from '../utils/dateUtils';
import { stripHtml } from '../utils/imageUtils';
import { MoodIllustration, StickerGraphic, WashiTapeStrip } from '../components/common/Decorations';
import type { MoodId } from '../types/diary';

const NOTE_COLORS = ['#FFF0F4', '#FFF8E8', '#EEF7F0', '#F2EEFA', '#EDF6FC'];

export const HomePage: React.FC = () => {
  const {
    preferences,
    updatePreferences,
    entries,
    moodLogs,
    gratitudes,
    memories,
    affirmations,
    littleThings,
    littleGoals,
    journalingStreak,
    startNewEntryForDate,
    openEntryById,
    setActivePage,
    saveMoodLog,
    saveLittleThing,
    deleteLittleThing,
    saveLittleGoal,
    deleteLittleGoal,
    loadDemoScrapbook,
    showToast,
  } = useDiary();

  const todayStr = getTodayDateStr();
  const timeGreeting = getTimeGreeting();

  const [newGoalText, setNewGoalText] = useState('');
  const [newLittleThingText, setNewLittleThingText] = useState('');

  // Day-of-year deterministic index for daily quote & affirmation
  const dayIndex = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  }, []);

  const dailyQuote = DAILY_QUOTES[dayIndex % DAILY_QUOTES.length];

  const activeAffirmation = useMemo(() => {
    const favs = affirmations.filter((a) => a.isFavorite);
    const pool = favs.length > 0 ? favs.map((a) => a.text) : affirmations.length > 0 ? affirmations.map((a) => a.text) : DEFAULT_AFFIRMATIONS;
    return pool[dayIndex % pool.length];
  }, [affirmations, dayIndex]);

  const todaysMoodLog = useMemo(() => moodLogs.find((m) => m.date === todayStr), [moodLogs, todayStr]);
  const todaysGoals = useMemo(() => littleGoals.filter((g) => g.date === todayStr), [littleGoals, todayStr]);
  const recentEntries = useMemo(() => entries.slice(0, 4), [entries]);
  const recentGratitudes = useMemo(() => gratitudes.slice(0, 3), [gratitudes]);

  // Mini Calendar Preview
  const now = new Date();
  const miniCalCells = useMemo(() => getMonthDaysGrid(now.getFullYear(), now.getMonth()), []);
  const entryDatesSet = useMemo(() => new Set(entries.map((e) => e.date)), [entries]);
  const moodByDate = useMemo(() => {
    const map: Record<string, MoodId> = {};
    for (const log of moodLogs) {
      if (!map[log.date]) map[log.date] = log.mood;
    }
    for (const entry of entries) {
      if (!map[entry.date]) map[entry.date] = entry.mood;
    }
    return map;
  }, [moodLogs, entries]);

  // Gentle in-app daily reminder check
  const hasTodayEntry = entryDatesSet.has(todayStr);
  const showReminderBanner =
    preferences.reminderEnabled &&
    !hasTodayEntry &&
    preferences.lastReminderDismissedDate !== todayStr;

  const handleQuickMood = async (moodId: MoodId) => {
    await saveMoodLog({
      id: todaysMoodLog?.id || generateId('mood'),
      date: todayStr,
      mood: moodId,
      note: todaysMoodLog?.note || '',
      intensity: todaysMoodLog?.intensity || 4,
      createdAt: new Date().toISOString(),
    });
    showToast(`Logged today's mood as ${MOOD_MAP[moodId].label} ${MOOD_MAP[moodId].emoji}`);
  };

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = newGoalText.trim();
    if (!text) return;
    await saveLittleGoal({
      id: generateId('lg'),
      date: todayStr,
      text,
      completed: false,
      createdAt: new Date().toISOString(),
    });
    setNewGoalText('');
  };

  const handleAddLittleThing = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = newLittleThingText.trim();
    if (!text) return;
    const color = NOTE_COLORS[littleThings.length % NOTE_COLORS.length];
    const rotation = ((littleThings.length % 5) - 2) * 1.1;
    await saveLittleThing({
      id: generateId('lt'),
      text,
      date: todayStr,
      color,
      rotation,
      createdAt: new Date().toISOString(),
    });
    setNewLittleThingText('');
    showToast('Pinned to your little things board 🌸');
  };

  const isBrandNew = entries.length === 0 && moodLogs.length === 0 && memories.length === 0;

  return (
    <div className="space-y-6 pb-10">
      {/* Gentle In-App Reminder Banner */}
      {showReminderBanner && (
        <div className="diary-card px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-card-alt)] border-dashed">
          <div className="flex items-center gap-2.5 text-sm">
            <Bell className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span>
              <strong>Gentle check-in:</strong> Whenever you feel ready, your blank page for today is waiting. No pressure! 🌸
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => startNewEntryForDate(todayStr)}
              className="px-3 py-1 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] transition"
            >
              Open Page
            </button>
            <button
              onClick={() => updatePreferences({ lastReminderDismissedDate: todayStr })}
              className="p-1 rounded-lg hover:bg-black/5 text-[var(--text-muted)]"
              title="Dismiss for today"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Hero Welcome Scrapbook Card */}
      <section className="diary-card relative overflow-hidden p-6 sm:p-8">
        {preferences.showStickers && (
          <>
            <WashiTapeStrip pattern="pink-gingham" rotation={-6} className="absolute -top-2 left-8" />
            <WashiTapeStrip pattern="coquette-bows" rotation={5} className="hidden sm:block absolute -top-2 right-10" />
            <div className="hidden md:block absolute right-7 bottom-5 opacity-90 animate-float-slow">
              <StickerGraphic stickerId="blossom" size={56} />
            </div>
          </>
        )}

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pt-2">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold tracking-wide">
              <span>{timeGreeting.emoji}</span>
              <span>{formatReadableDate(todayStr)}</span>
              <span>•</span>
              <span>{new Date().toLocaleDateString('en-US', { weekday: 'long' })}</span>
            </div>

            <h1 className="font-hand text-4xl sm:text-5xl font-bold text-[var(--text-main)] leading-tight">
              {timeGreeting.greeting}, {preferences.userName || 'Sweetheart'}!
            </h1>
            <p className="text-[var(--text-muted)] text-base sm:text-lg">
              {preferences.welcomeSubtitle || 'A little space for everything that makes you, YOU.'}
            </p>
            <p className="text-xs text-[var(--text-muted)] italic">{timeGreeting.sub}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Gentle Streak Pill */}
            <div className="px-4 py-3 rounded-2xl bg-[var(--bg-card-alt)] border border-[var(--border-color)] flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--bg-card)] flex items-center justify-center text-[var(--accent)] shadow-xs">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-[var(--text-muted)] font-medium">Writing Streak</div>
                <div className="text-sm font-bold text-[var(--text-main)]">
                  {journalingStreak} {journalingStreak === 1 ? 'day' : 'days'} {journalingStreak > 0 ? '🌷' : '• start whenever'}
                </div>
              </div>
            </div>

            <button
              onClick={() => startNewEntryForDate(todayStr)}
              className="px-6 py-3.5 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition flex items-center gap-2.5 cursor-pointer"
            >
              <PenLine className="w-5 h-5" />
              <span>Write Today&apos;s Entry</span>
            </button>
          </div>
        </div>
      </section>

      {/* Optional Demo Mode Prompt if completely empty */}
      {isBrandNew && (
        <div className="diary-card p-5 border-dashed border-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[var(--bg-card-alt)]/50">
          <div className="flex items-start gap-3">
            <StickerGraphic stickerId="sparkle" size={38} />
            <div>
              <h2 className="font-bold text-base text-[var(--text-main)]">Welcome to your blank digital diary!</h2>
              <p className="text-sm text-[var(--text-muted)]">
                Start writing your own authentic memories right away, or optionally load a cozy sample scrapbook to explore all features first.
              </p>
            </div>
          </div>
          <button
            onClick={loadDemoScrapbook}
            className="px-4 py-2 rounded-xl border border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white text-sm font-bold transition shrink-0"
          >
            ✨ Try Sample Scrapbook
          </button>
        </div>
      )}

      {/* Row 1: Today's Mood + Daily Affirmation + Daily Quote */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Today's Mood */}
        <div className="diary-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-hand text-2xl font-bold flex items-center gap-2">
                <span>Today&apos;s Mood</span>
              </h2>
              <button
                onClick={() => setActivePage('mood')}
                className="text-xs font-semibold text-[var(--accent)] hover:underline flex items-center gap-1"
              >
                Tracker <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {todaysMoodLog ? (
              <div className="p-3.5 rounded-2xl bg-[var(--bg-card-alt)] border border-[var(--border-color)] flex items-center gap-3 mb-3">
                <MoodIllustration mood={todaysMoodLog.mood} size={44} />
                <div>
                  <div className="font-bold text-sm text-[var(--text-main)]">
                    Feeling {MOOD_MAP[todaysMoodLog.mood].label} {MOOD_MAP[todaysMoodLog.mood].emoji}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">
                    {MOOD_MAP[todaysMoodLog.mood].affirmation}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)] mb-3">
                How is your heart feeling right now? Every emotion is valid.
              </p>
            )}
          </div>

          <div className="grid grid-cols-6 gap-1.5">
            {MOODS.slice(0, 12).map((m) => {
              const selected = todaysMoodLog?.mood === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => handleQuickMood(m.id)}
                  title={m.label}
                  className={`p-1.5 rounded-xl border text-center transition flex flex-col items-center justify-center ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] scale-105 shadow-xs'
                      : 'border-transparent hover:border-[var(--border-color)] hover:bg-[var(--bg-card-alt)]'
                  }`}
                >
                  <span className="text-lg leading-none">{m.emoji}</span>
                  <span className="text-[9px] text-[var(--text-muted)] mt-1 truncate w-full">{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Daily Affirmation */}
        <div className="diary-card p-5 relative overflow-hidden flex flex-col justify-between bg-[var(--bg-card-alt)]/55">
          {preferences.showStickers && (
            <div className="absolute -right-2 -top-2 opacity-75">
              <StickerGraphic stickerId="heart" size={44} />
            </div>
          )}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                <Sparkles className="w-3.5 h-3.5" /> Daily Affirmation
              </span>
              <button
                onClick={() => setActivePage('growth')}
                className="text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                My Affirmations
              </button>
            </div>
            <p className="font-hand text-2xl sm:text-[26px] leading-snug text-[var(--text-main)] py-2">
              &ldquo;{activeAffirmation}&rdquo;
            </p>
          </div>
          <div className="text-xs text-[var(--text-muted)] pt-3 border-t border-[var(--border-color)]/70">
            Take a slow breath and let this be true today 🌷
          </div>
        </div>

        {/* Daily Quote */}
        <div className="diary-card p-5 flex flex-col justify-between relative">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--secondary)] mb-3">
              <Quote className="w-3.5 h-3.5" /> Daily Quote
            </div>
            <blockquote className="font-editorial italic text-lg leading-relaxed text-[var(--text-main)]">
              &ldquo;{dailyQuote.quote}&rdquo;
            </blockquote>
          </div>
          <div className="flex items-center justify-between pt-3 mt-3 border-t border-[var(--border-color)]/70">
            <span className="text-xs font-semibold text-[var(--text-muted)]">— {dailyQuote.author}</span>
            {preferences.showStickers && <StickerGraphic stickerId="daisy" size={26} />}
          </div>
        </div>
      </div>

      {/* Row 2: Today's Little Goals + Gratitude Highlights + Calendar Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Today's Little Goals */}
        <div className="diary-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-hand text-2xl font-bold">Today&apos;s Little Goals</h2>
            <span className="text-xs text-[var(--text-muted)]">
              {todaysGoals.filter((g) => g.completed).length}/{todaysGoals.length} done
            </span>
          </div>

          <form onSubmit={handleAddGoal} className="flex gap-2 mb-3">
            <input
              type="text"
              value={newGoalText}
              onChange={(e) => setNewGoalText(e.target.value)}
              placeholder="One gentle intention..."
              className="flex-1 px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-sm outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition"
              title="Add little goal"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          <div className="space-y-2 flex-1">
            {todaysGoals.length === 0 ? (
              <div className="text-center py-6 text-xs text-[var(--text-muted)] border border-dashed border-[var(--border-color)] rounded-2xl">
                Add tiny, kind intentions—like drinking tea or stepping outside for 5 minutes ✨
              </div>
            ) : (
              todaysGoals.map((goal) => (
                <div
                  key={goal.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--bg-card-alt)]/50 border border-[var(--border-color)]/70 group"
                >
                  <button
                    onClick={() => saveLittleGoal({ ...goal, completed: !goal.completed })}
                    className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                  >
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                        goal.completed
                          ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                          : 'border-[var(--secondary)] bg-[var(--bg-card)]'
                      }`}
                    >
                      {goal.completed && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span
                      className={`text-sm truncate ${
                        goal.completed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-main)]'
                      }`}
                    >
                      {goal.text}
                    </span>
                  </button>
                  <button
                    onClick={() => deleteLittleGoal(goal.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-[var(--text-muted)] hover:text-rose-500 transition"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Gratitude Highlights */}
        <div className="diary-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-hand text-2xl font-bold flex items-center gap-1.5">
              Gratitude Highlights <Heart className="w-4 h-4 text-[var(--accent)] fill-current" />
            </h2>
            <button
              onClick={() => setActivePage('gratitude')}
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              Open Journal
            </button>
          </div>

          {recentGratitudes.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6 px-4 border border-dashed border-[var(--border-color)] rounded-2xl">
              <StickerGraphic stickerId="letter" size={38} />
              <p className="text-xs text-[var(--text-muted)] mt-2 mb-3">
                Notice 3 small things that brought warmth today.
              </p>
              <button
                onClick={() => setActivePage('gratitude')}
                className="px-3.5 py-1.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold hover:bg-[var(--accent)] hover:text-white transition"
              >
                Write Gratitude
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 flex-1">
              {recentGratitudes.map((g) => (
                <div
                  key={g.id}
                  className="p-3 rounded-2xl bg-[var(--bg-card-alt)]/60 border border-[var(--border-color)]"
                >
                  <div className="text-[11px] font-bold text-[var(--accent)] mb-1">
                    {formatShortDate(g.date)}
                  </div>
                  <ul className="text-xs space-y-1 text-[var(--text-main)]">
                    {g.threeThings.filter(Boolean).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-[var(--accent)]">✿</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Calendar Preview */}
        <div className="diary-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-hand text-2xl font-bold flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-[var(--accent)]" />
              {now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <button
              onClick={() => setActivePage('calendar')}
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              Full Calendar
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-[var(--text-muted)] mb-1.5">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {miniCalCells.map((cell, idx) => {
              if (!cell.dateStr) return <div key={idx} className="h-8" />;
              const isToday = cell.dateStr === todayStr;
              const hasEntry = entryDatesSet.has(cell.dateStr);
              const mood = moodByDate[cell.dateStr];
              return (
                <button
                  key={cell.dateStr}
                  onClick={() => {
                    const existing = entries.find((e) => e.date === cell.dateStr);
                    if (existing) openEntryById(existing.id);
                    else startNewEntryForDate(cell.dateStr!);
                  }}
                  title={cell.dateStr}
                  className={`h-8 rounded-lg text-xs font-semibold flex flex-col items-center justify-center relative transition ${
                    isToday
                      ? 'bg-[var(--accent)] text-white shadow-xs'
                      : hasEntry
                      ? 'bg-[var(--accent-soft)] text-[var(--text-main)] hover:scale-105'
                      : 'hover:bg-[var(--bg-card-alt)] text-[var(--text-main)]'
                  }`}
                >
                  <span className="leading-none">{cell.day}</span>
                  {mood && !isToday && (
                    <span className="text-[9px] leading-none mt-0.5">{MOOD_MAP[mood].emoji}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 3: Recent Diary Entries as Scrapbook Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-hand text-3xl font-bold">Recent Diary Pages</h2>
            <p className="text-xs text-[var(--text-muted)]">Your latest stories, memories, and quiet thoughts</p>
          </div>
          <button
            onClick={() => setActivePage('diary')}
            className="px-3.5 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-xs font-bold hover:bg-[var(--accent-soft)] transition"
          >
            View All Entries ({entries.length})
          </button>
        </div>

        {recentEntries.length === 0 ? (
          <div className="diary-card p-8 text-center border-dashed">
            <div className="flex justify-center mb-2">
              <StickerGraphic stickerId="strawberry" size={48} />
            </div>
            <h3 className="font-hand text-2xl font-bold">Your diary pages are waiting</h3>
            <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto mt-1 mb-4">
              Choose from 10 cozy templates—lined paper, pink scrapbook, photo diary, or letter to yourself.
            </p>
            <button
              onClick={() => startNewEntryForDate(todayStr)}
              className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-bold hover:bg-[var(--accent-hover)] transition"
            >
              Create Your First Entry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 pt-2">
            {recentEntries.map((entry, idx) => {
              const mood = MOOD_MAP[entry.mood];
              const tpl = TEMPLATE_MAP[entry.template];
              const previewText = stripHtml(entry.contentHtml) || entry.prompts.feeling || entry.prompts.happened || 'Open to read this page...';
              const tilt = idx % 2 === 0 ? '-0.8deg' : '0.8deg';
              return (
                <div
                  key={entry.id}
                  onClick={() => openEntryById(entry.id)}
                  style={{ transform: `rotate(${tilt})` }}
                  className="diary-card diary-card-hover p-5 cursor-pointer relative flex flex-col justify-between min-h-[210px]"
                >
                  {preferences.showStickers && (
                    <WashiTapeStrip
                      pattern={idx % 2 === 0 ? 'pink-gingham' : 'cream-floral'}
                      rotation={idx % 2 === 0 ? -4 : 4}
                      className="absolute -top-3 left-1/2 -translate-x-1/2"
                    />
                  )}
                  <div className="pt-2">
                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
                      <span>{formatShortDate(entry.date)}</span>
                      <span title={mood?.label}>{mood?.emoji} {mood?.label}</span>
                    </div>
                    <h3 className="font-hand text-2xl font-bold text-[var(--text-main)] line-clamp-2 leading-tight mb-2">
                      {entry.title || 'Untitled Page'}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] line-clamp-3 leading-relaxed">
                      {previewText}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-[var(--border-color)]/70 text-[11px]">
                    <span className="px-2 py-0.5 rounded-full bg-[var(--bg-card-alt)] text-[var(--secondary)] font-semibold">
                      {tpl?.icon} {tpl?.name}
                    </span>
                    {entry.photos.length > 0 && (
                      <span className="text-[var(--text-muted)]">📸 {entry.photos.length}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Row 4: Little Things Worth Remembering */}
      <section className="diary-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-hand text-3xl font-bold flex items-center gap-2">
              Little Things Worth Remembering
              {preferences.showStickers && <StickerGraphic stickerId="cherries" size={28} />}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Tiny sticky notes for overheard laughs, pretty sunsets, songs on repeat, and sweet little details
            </p>
          </div>

          <form onSubmit={handleAddLittleThing} className="flex gap-2 w-full sm:w-auto sm:min-w-[300px]">
            <input
              type="text"
              value={newLittleThingText}
              onChange={(e) => setNewLittleThingText(e.target.value)}
              placeholder="Pin a tiny sweet memory..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-sm outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold transition shrink-0"
            >
              Pin It
            </button>
          </form>
        </div>

        {littleThings.length === 0 ? (
          <div className="text-center py-8 text-sm text-[var(--text-muted)] border border-dashed border-[var(--border-color)] rounded-2xl">
            Nothing pinned yet—add a small detail you don&apos;t want to forget! 🌸
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {littleThings.map((item) => (
              <div
                key={item.id}
                style={{
                  backgroundColor: preferences.darkMode ? 'var(--bg-card-alt)' : item.color,
                  transform: `rotate(${item.rotation}deg)`,
                }}
                className="p-4 rounded-2xl border border-[var(--border-color)] shadow-sm relative group transition hover:scale-[1.02]"
              >
                <div className="w-3 h-3 rounded-full bg-[var(--accent)] mx-auto -mt-5 mb-2 shadow-xs border border-white/60" />
                <p className="font-hand text-xl text-[var(--text-main)] leading-snug">{item.text}</p>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-black/5 text-[11px] text-[var(--text-muted)]">
                  <span>{formatShortDate(item.date)}</span>
                  <button
                    onClick={() => deleteLittleThing(item.id)}
                    className="opacity-0 group-hover:opacity-100 text-rose-500 hover:underline transition"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
