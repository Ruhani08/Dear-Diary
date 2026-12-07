import React, { useMemo, useState } from 'react';
import { Award, Check, Edit3, Heart, Plus, SmilePlus, Sparkles, Sprout, Stamp, Trash2 } from 'lucide-react';
import { DEFAULT_AFFIRMATIONS, GOAL_CATEGORIES, MEMORY_STAMPS } from '../../data/constants';
import { useDiary } from '../../context/DiaryContext';
import type { GoalCategory, GoalItem, MySpaceTab } from '../../types/diary';
import { calculateGentleStreak, formatReadableDate, generateId, getTodayDateStr, getWeekDates } from '../../utils/dateUtils';
import { DreamCornerPage } from '../myspace/DreamCornerPage';
import { ChaptersWrappedPage } from '../myspace/ChaptersWrappedPage';
import { MoodTrackerPage } from '../MoodTrackerPage';
import { StickerGraphic } from '../../components/common/Decorations';

export const MySpaceHubPage: React.FC = () => {
  const {
    mySpaceTab,
    setMySpaceTab,
    entries,
    voiceEntries,
    memories,
    letters,
    timeCapsules,
    dreamItems,
    visionBoards,
    soundtracks,
    gratitudes,
    scrapbooks,
    habits,
    saveHabit,
    deleteHabit,
    toggleHabitDate,
    goals,
    saveGoal,
    deleteGoal,
    affirmations,
    saveAffirmation,
    deleteAffirmation,
    wins,
    saveWin,
    deleteWin,
    requestConfirm,
    showToast,
  } = useDiary();

  const todayStr = getTodayDateStr();
  const weekDates = useMemo(() => getWeekDates(todayStr), [todayStr]);

  // Habits, Goals, Affirmations, Wins state
  const [habitName, setHabitName] = useState('');
  const [habitIcon, setHabitIcon] = useState('🌷');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalCat, setGoalCat] = useState<GoalCategory>('personal');
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [affText, setAffText] = useState('');
  const [winText, setWinText] = useState('');

  // Cosmetic Memory Stamps unlocked organically from user's own milestones
  const unlockedStampIds = useMemo(() => {
    const set = new Set<string>();
    if (entries.length >= 1) set.add('first-page');
    if (voiceEntries.length >= 1) set.add('voice-keeper');
    if (memories.length >= 5) set.add('museum-curator');
    if (letters.length >= 1 || timeCapsules.length >= 1) set.add('time-traveler');
    if (dreamItems.length >= 1 || visionBoards.length >= 1) set.add('dream-weaver');
    if (soundtracks.length >= 1) set.add('soundtrack-soul');
    if (gratitudes.length >= 1) set.add('gratitude-bloom');
    if (scrapbooks.length >= 1) set.add('scrapbook-artist');
    return set;
  }, [entries, voiceEntries, memories, letters, timeCapsules, dreamItems, visionBoards, soundtracks, gratitudes, scrapbooks]);

  const displayedAffirmations = useMemo(() => {
    if (affirmations.length > 0) return affirmations;
    return DEFAULT_AFFIRMATIONS.map((t, i) => ({
      id: `builtin-${i}`,
      text: t,
      isFavorite: i === 0,
      isCustom: false,
      createdAt: '',
    }));
  }, [affirmations]);

  const tabs: { id: MySpaceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dreams', label: 'Dream Corner', icon: Sparkles },
    { id: 'habits-goals', label: 'Habits, Goals & Wins', icon: Sprout },
    { id: 'affirmations-mood', label: 'Mood & Affirmations', icon: SmilePlus },
    { id: 'chapters-wrapped', label: 'Chapters & Wrapped', icon: Award },
    { id: 'stamps', label: 'Memory Stamps', icon: Stamp },
  ];

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-hand text-4xl font-bold text-[var(--text-main)]">My Space</h1>
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = mySpaceTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setMySpaceTab(t.id)}
                className={`px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition ${
                  active
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-[var(--accent-soft)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {mySpaceTab === 'dreams' && <DreamCornerPage />}

      {/* HABITS, GOALS & LITTLE WINS */}
      {mySpaceTab === 'habits-goals' && (
        <div className="space-y-8 max-w-4xl">
          {/* Little Wins */}
          <section className="diary-card p-5 space-y-3">
            <h2 className="font-hand text-3xl font-bold">Little Wins 🎉</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Save small achievements without needing to create a full diary entry.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!winText.trim()) return;
                await saveWin({
                  id: generateId('win'),
                  date: todayStr,
                  text: winText.trim(),
                  createdAt: new Date().toISOString(),
                });
                setWinText('');
                showToast('Celebrated! 🎉');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={winText}
                onChange={(e) => setWinText(e.target.value)}
                placeholder="One tiny victory today..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold">
                Celebrate
              </button>
            </form>
            {wins.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {wins.slice(0, 6).map((w) => (
                  <div key={w.id} className="p-3 rounded-xl bg-[var(--bg-card-alt)]/50 border border-[var(--border-color)] flex items-center justify-between text-xs">
                    <span>🏆 {w.text} <span className="text-[var(--text-muted)]">({formatReadableDate(w.date)})</span></span>
                    <button onClick={() => deleteWin(w.id)} className="text-rose-500">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Habits */}
          <section className="diary-card p-5 space-y-4">
            <h2 className="font-hand text-3xl font-bold">Gentle Habit Tracker 🌱</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!habitName.trim()) return;
                await saveHabit({
                  id: generateId('hab'),
                  name: habitName.trim(),
                  icon: habitIcon,
                  color: '#D96B8A',
                  targetPerWeek: 5,
                  completedDates: [],
                  createdAt: new Date().toISOString(),
                });
                setHabitName('');
                showToast('Habit added 🌱');
              }}
              className="flex flex-wrap gap-2"
            >
              <input
                type="text"
                value={habitName}
                onChange={(e) => setHabitName(e.target.value)}
                placeholder="Add a cozy daily ritual..."
                className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
              <select value={habitIcon} onChange={(e) => setHabitIcon(e.target.value)} className="px-3 py-2 rounded-xl border border-[var(--border-color)] text-sm">
                {['🌷', '💧', '📖', '🧘‍♀️', '🍵', '☀️', '🌙'].map((ic) => (
                  <option key={ic} value={ic}>{ic}</option>
                ))}
              </select>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold flex items-center gap-1">
                <Plus className="w-4 h-4" /> Add
              </button>
            </form>

            {habits.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-[var(--text-muted)] border-b border-[var(--border-color)]">
                      <th className="text-left py-2 pr-4">Habit</th>
                      {weekDates.map((d) => (
                        <th key={d} className="px-2 py-2 text-center">
                          {new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' })}
                        </th>
                      ))}
                      <th className="px-2 py-2 text-center">Streak</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {habits.map((h) => (
                      <tr key={h.id} className="border-b border-[var(--border-color)]/40">
                        <td className="py-2.5 pr-4 font-semibold">{h.icon} {h.name}</td>
                        {weekDates.map((d) => {
                          const done = h.completedDates.includes(d);
                          return (
                            <td key={d} className="px-2 py-2.5 text-center">
                              <button
                                onClick={() => toggleHabitDate(h.id, d)}
                                className={`w-6 h-6 rounded-lg border inline-flex items-center justify-center ${
                                  done ? 'bg-[var(--accent)] border-[var(--accent)] text-white' : 'border-[var(--border-color)]'
                                }`}
                              >
                                {done && <Check className="w-3.5 h-3.5" />}
                              </button>
                            </td>
                          );
                        })}
                        <td className="px-2 py-2.5 text-center text-xs font-bold text-[var(--accent)]">
                          {calculateGentleStreak(h.completedDates)}d
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            onClick={() =>
                              requestConfirm({
                                title: 'Delete habit?',
                                message: `Remove "${h.name}"?`,
                                onConfirm: () => deleteHabit(h.id),
                              })
                            }
                            className="p-1 text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Goals */}
          <section className="diary-card p-5 space-y-4">
            <h2 className="font-hand text-3xl font-bold">Personal Goals 🎯</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!goalTitle.trim()) return;
                const existing = editingGoalId ? goals.find((g) => g.id === editingGoalId) : undefined;
                const item: GoalItem = {
                  id: existing?.id || generateId('goal'),
                  title: goalTitle.trim(),
                  description: existing?.description || '',
                  category: goalCat,
                  completed: existing?.completed || false,
                  completedAt: existing?.completedAt,
                  createdAt: existing?.createdAt || new Date().toISOString(),
                };
                await saveGoal(item);
                setGoalTitle('');
                setEditingGoalId(null);
                showToast('Goal saved ✨');
              }}
              className="flex flex-wrap gap-2"
            >
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Add a goal..."
                className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
              <select value={goalCat} onChange={(e) => setGoalCat(e.target.value as GoalCategory)} className="px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs font-bold">
                {GOAL_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>
                ))}
              </select>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold">
                {editingGoalId ? 'Update' : 'Save'}
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {goals.map((g) => (
                <div key={g.id} className="p-3.5 rounded-2xl bg-[var(--bg-page)]/50 border border-[var(--border-color)] flex items-center justify-between gap-2">
                  <button
                    onClick={() => saveGoal({ ...g, completed: !g.completed, completedAt: !g.completed ? todayStr : undefined })}
                    className="flex items-center gap-2.5 text-left flex-1"
                  >
                    <span className={`w-5 h-5 rounded-md border flex items-center justify-center ${g.completed ? 'bg-[var(--accent)] border-[var(--accent)] text-white' : 'border-[var(--secondary)]'}`}>
                      {g.completed && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span className={`text-sm font-semibold ${g.completed ? 'line-through text-[var(--text-muted)]' : ''}`}>
                      {g.title}
                    </span>
                  </button>
                  <div className="flex gap-1">
                    <button onClick={() => { setEditingGoalId(g.id); setGoalTitle(g.title); setGoalCat(g.category); }} className="p-1 text-[var(--text-muted)]">
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => deleteGoal(g.id)} className="p-1 text-rose-500">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* AFFIRMATIONS & MOOD */}
      {mySpaceTab === 'affirmations-mood' && (
        <div className="space-y-8">
          <section className="diary-card p-6 space-y-4 max-w-4xl">
            <h2 className="font-hand text-3xl font-bold">Affirmations Deck 💖</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!affText.trim()) return;
                await saveAffirmation({
                  id: generateId('aff'),
                  text: affText.trim(),
                  isFavorite: true,
                  isCustom: true,
                  createdAt: new Date().toISOString(),
                });
                setAffText('');
                showToast('Affirmation saved 💖');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={affText}
                onChange={(e) => setAffText(e.target.value)}
                placeholder="Write a comforting affirmation..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold">
                Add
              </button>
            </form>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {displayedAffirmations.map((aff) => (
                <div key={aff.id} className="p-4 rounded-2xl bg-[var(--bg-card-alt)]/50 border border-[var(--border-color)] flex justify-between items-start gap-2">
                  <p className="font-hand text-2xl">&ldquo;{aff.text}&rdquo;</p>
                  <div className="flex flex-col items-end gap-1">
                    <button
                      onClick={() =>
                        saveAffirmation({
                          ...aff,
                          id: aff.id.startsWith('builtin-') ? generateId('aff') : aff.id,
                          isFavorite: !aff.isFavorite,
                          createdAt: aff.createdAt || new Date().toISOString(),
                        })
                      }
                      className={aff.isFavorite ? 'text-rose-500' : 'text-[var(--text-muted)]'}
                    >
                      <Heart className={`w-4 h-4 ${aff.isFavorite ? 'fill-current' : ''}`} />
                    </button>
                    {aff.isCustom && (
                      <button onClick={() => deleteAffirmation(aff.id)} className="text-[11px] text-rose-500">
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <MoodTrackerPage />
        </div>
      )}

      {mySpaceTab === 'chapters-wrapped' && <ChaptersWrappedPage />}

      {/* COSMETIC MEMORY STAMPS */}
      {mySpaceTab === 'stamps' && (
        <div className="space-y-4 max-w-4xl">
          <div>
            <h2 className="font-hand text-3xl font-bold">Cosmetic Memory Stamps 📮</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Cute keepsake stamps that unlock naturally as you write, record, and preserve memories—no pressure, never competitive.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {MEMORY_STAMPS.map((st) => {
              const unlocked = unlockedStampIds.has(st.id);
              return (
                <div
                  key={st.id}
                  className={`diary-card p-5 text-center space-y-2 border-dashed ${
                    unlocked ? 'bg-[var(--bg-card)]' : 'opacity-55 grayscale'
                  }`}
                >
                  <div className="flex justify-center">
                    <StickerGraphic stickerId={st.stickerId} size={48} />
                  </div>
                  <div className="font-hand text-2xl font-bold">{st.title}</div>
                  <p className="text-xs text-[var(--text-muted)]">{st.subtitle}</p>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      unlocked ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'bg-black/5 text-[var(--text-muted)]'
                    }`}
                  >
                    {unlocked ? 'Collected ✨' : 'Waiting gently'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
