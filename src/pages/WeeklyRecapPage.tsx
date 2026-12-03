import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Save, Sparkles } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { MOOD_MAP } from '../data/constants';
import { useDiary } from '../context/DiaryContext';
import type { MoodId } from '../types/diary';
import { formatShortDate, getTodayDateStr, getWeekDates } from '../utils/dateUtils';
import { StickerGraphic } from '../components/common/Decorations';

export const WeeklyRecapPage: React.FC = () => {
  const {
    entries,
    moodLogs,
    gratitudes,
    habits,
    wins,
    goals,
    memories,
    recapReflections,
    saveRecapReflection,
    openEntryById,
    showToast,
  } = useDiary();

  const [mode, setMode] = useState<'weekly' | 'monthly'>('weekly');
  const [weekAnchor, setWeekAnchor] = useState(getTodayDateStr());
  const [monthAnchor, setMonthAnchor] = useState(() => getTodayDateStr().slice(0, 7)); // YYYY-MM

  const weekDates = useMemo(() => getWeekDates(weekAnchor), [weekAnchor]);
  const periodKey = mode === 'weekly' ? `weekly-${weekDates[0]}` : `monthly-${monthAnchor}`;

  const existingReflection = useMemo(
    () => recapReflections.find((r) => r.id === periodKey),
    [recapReflections, periodKey]
  );

  const [wentWell, setWentWell] = useState(existingReflection?.wentWell || '');
  const [wantToImprove, setWantToImprove] = useState(existingReflection?.wantToImprove || '');
  const [lessonsLearned, setLessonsLearned] = useState(existingReflection?.lessonsLearned || '');

  // Keep local inputs synced when period switches
  React.useEffect(() => {
    setWentWell(existingReflection?.wentWell || '');
    setWantToImprove(existingReflection?.wantToImprove || '');
    setLessonsLearned(existingReflection?.lessonsLearned || '');
  }, [periodKey, existingReflection]);

  const inPeriod = (dateStr: string) => {
    if (mode === 'weekly') return weekDates.includes(dateStr);
    return dateStr.startsWith(monthAnchor);
  };

  const periodStats = useMemo(() => {
    const pEntries = entries.filter((e) => inPeriod(e.date));
    const pMoods = moodLogs.filter((m) => inPeriod(m.date));
    const pGratitudes = gratitudes.filter((g) => inPeriod(g.date));
    const pWins = wins.filter((w) => inPeriod(w.date));
    const pMemories = memories.filter((m) => inPeriod(m.date));
    const pGoalsDone = goals.filter((g) => g.completed && g.completedAt && inPeriod(g.completedAt));

    let habitCheckins = 0;
    for (const h of habits) {
      habitCheckins += h.completedDates.filter((d) => inPeriod(d)).length;
    }

    // Mood tally from both moodLogs & entries
    const moodCount: Partial<Record<MoodId, number>> = {};
    for (const m of pMoods) moodCount[m.mood] = (moodCount[m.mood] || 0) + 1;
    for (const e of pEntries) {
      if (!pMoods.some((m) => m.date === e.date)) {
        moodCount[e.mood] = (moodCount[e.mood] || 0) + 1;
      }
    }

    const moodChart = Object.entries(moodCount).map(([id, count]) => ({
      name: `${MOOD_MAP[id as MoodId]?.emoji || ''} ${MOOD_MAP[id as MoodId]?.label || id}`,
      count,
    }));

    const uniqueJournalDays = new Set(pEntries.map((e) => e.date)).size;

    return {
      pEntries,
      pGratitudes,
      pWins,
      pMemories,
      pGoalsDone,
      habitCheckins,
      moodChart,
      uniqueJournalDays,
    };
  }, [entries, moodLogs, gratitudes, habits, wins, goals, memories, mode, weekDates, monthAnchor]);

  const shiftPeriod = (dir: -1 | 1) => {
    if (mode === 'weekly') {
      const d = new Date(weekAnchor + 'T12:00:00');
      d.setDate(d.getDate() + dir * 7);
      setWeekAnchor(d.toISOString().slice(0, 10));
    } else {
      const [y, m] = monthAnchor.split('-').map(Number);
      const d = new Date(y, m - 1 + dir, 15);
      setMonthAnchor(d.toISOString().slice(0, 7));
    }
  };

  const handleSaveReflection = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveRecapReflection({
      id: periodKey,
      type: mode,
      periodKey,
      wentWell: wentWell.trim(),
      wantToImprove: wantToImprove.trim(),
      lessonsLearned: lessonsLearned.trim(),
      updatedAt: new Date().toISOString(),
    });
    showToast('Recap reflection saved ✨');
  };

  const periodTitle =
    mode === 'weekly'
      ? `${formatShortDate(weekDates[0])} – ${formatShortDate(weekDates[6])}`
      : new Date(monthAnchor + '-15T12:00:00').toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric',
        });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-hand text-4xl font-bold flex items-center gap-2">
            <span>Weekly & Monthly Recap</span>
            <StickerGraphic stickerId="sparkle" size={32} />
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Automatically gathered strictly from what you actually wrote and logged—never fabricated.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] p-1">
            <button
              onClick={() => setMode('weekly')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition ${
                mode === 'weekly' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)]'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setMode('monthly')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition ${
                mode === 'monthly' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)]'
              }`}
            >
              Monthly
            </button>
          </div>

          <div className="flex items-center gap-1 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl px-2 py-1">
            <button onClick={() => shiftPeriod(-1)} className="p-1.5 hover:bg-[var(--accent-soft)] rounded-xl">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold px-2">{periodTitle}</span>
            <button onClick={() => shiftPeriod(1)} className="p-1.5 hover:bg-[var(--accent-soft)] rounded-xl">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Real Stats Summary Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="diary-card p-4 text-center">
          <div className="text-xs text-[var(--text-muted)] font-semibold">Diary Entries</div>
          <div className="font-hand text-4xl font-bold text-[var(--accent)] mt-1">
            {periodStats.pEntries.length}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            across {periodStats.uniqueJournalDays} {periodStats.uniqueJournalDays === 1 ? 'day' : 'days'}
          </div>
        </div>
        <div className="diary-card p-4 text-center">
          <div className="text-xs text-[var(--text-muted)] font-semibold">Habits Checked</div>
          <div className="font-hand text-4xl font-bold text-[var(--accent)] mt-1">
            {periodStats.habitCheckins}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">gentle check-ins</div>
        </div>
        <div className="diary-card p-4 text-center">
          <div className="text-xs text-[var(--text-muted)] font-semibold">Personal Wins</div>
          <div className="font-hand text-4xl font-bold text-[var(--accent)] mt-1">
            {periodStats.pWins.length}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            {mode === 'monthly' ? `${periodStats.pGoalsDone.length} goals completed` : 'celebrated moments'}
          </div>
        </div>
        <div className="diary-card p-4 text-center">
          <div className="text-xs text-[var(--text-muted)] font-semibold">Memories & Gratitude</div>
          <div className="font-hand text-4xl font-bold text-[var(--accent)] mt-1">
            {periodStats.pMemories.length + periodStats.pGratitudes.length}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">saved keepsakes</div>
        </div>
      </div>

      {/* Mood Overview + Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="diary-card p-5">
          <h2 className="font-hand text-2xl font-bold mb-2">
            {mode === 'weekly' ? 'Moods Experienced This Week' : 'Monthly Mood Overview'}
          </h2>
          {periodStats.moodChart.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-10 text-center">
              No mood logs or entries recorded during {periodTitle}.
            </p>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={periodStats.moodChart}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="var(--accent)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Highlights from User's Entries, Gratitude, Wins & Memories */}
        <div className="diary-card p-5 space-y-4">
          <h2 className="font-hand text-2xl font-bold">Real Highlights from {periodTitle}</h2>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">
              Gratitude Highlights
            </div>
            {periodStats.pGratitudes.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No gratitude cards logged in this period yet.</p>
            ) : (
              <ul className="space-y-1 text-xs">
                {periodStats.pGratitudes.flatMap((g) => g.threeThings.filter(Boolean)).slice(0, 5).map((t, i) => (
                  <li key={i}>✿ {t}</li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">
              Personal Wins
            </div>
            {periodStats.pWins.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No wins logged in this period yet.</p>
            ) : (
              <ul className="space-y-1 text-xs">
                {periodStats.pWins.map((w) => (
                  <li key={w.id}>🏆 {w.text}</li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-1">
              Favourite Memories & Pages
            </div>
            {periodStats.pMemories.length === 0 && periodStats.pEntries.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No diary pages or memories in this period yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {periodStats.pMemories.map((m) => (
                  <span key={m.id} className="px-2.5 py-1 rounded-full bg-[var(--bg-card-alt)] text-xs font-semibold">
                    📸 {m.title}
                  </span>
                ))}
                {periodStats.pEntries.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => openEntryById(e.id)}
                    className="px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold hover:underline"
                  >
                    📖 {e.title || formatShortDate(e.date)}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* User's Own Reflection Section */}
      <form onSubmit={handleSaveReflection} className="diary-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-hand text-3xl font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--accent)]" />
            <span>Your Personal Reflection ({periodTitle})</span>
          </h2>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" /> Save Reflection
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-[var(--bg-page)]/50 border border-[var(--border-color)]">
            <label className="text-xs font-bold text-[var(--accent)] block mb-1.5">What went well</label>
            <textarea
              rows={4}
              value={wentWell}
              onChange={(e) => setWentWell(e.target.value)}
              placeholder="Celebrate anything that brought joy or peace..."
              className="w-full bg-transparent text-sm outline-none resize-none"
            />
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-page)]/50 border border-[var(--border-color)]">
            <label className="text-xs font-bold text-[var(--accent)] block mb-1.5">What I want to gently improve</label>
            <textarea
              rows={4}
              value={wantToImprove}
              onChange={(e) => setWantToImprove(e.target.value)}
              placeholder="One compassionate adjustment for next time..."
              className="w-full bg-transparent text-sm outline-none resize-none"
            />
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-page)]/50 border border-[var(--border-color)]">
            <label className="text-xs font-bold text-[var(--accent)] block mb-1.5">Lessons learned</label>
            <textarea
              rows={4}
              value={lessonsLearned}
              onChange={(e) => setLessonsLearned(e.target.value)}
              placeholder="Wisdom or reminders to carry forward..."
              className="w-full bg-transparent text-sm outline-none resize-none"
            />
          </div>
        </div>
      </form>
    </div>
  );
};
