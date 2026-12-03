import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Edit3,
  Heart,
  Lock,
  MailOpen,
  Plus,
  Sparkles,
  Sprout,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DEFAULT_AFFIRMATIONS, GOAL_CATEGORIES } from '../data/constants';
import { useDiary } from '../context/DiaryContext';
import type { GoalCategory, GoalItem } from '../types/diary';
import {
  calculateGentleStreak,
  formatReadableDate,
  formatShortDate,
  generateId,
  getMonthDaysGrid,
  getTodayDateStr,
  getWeekDates,
} from '../utils/dateUtils';
import { StickerGraphic } from '../components/common/Decorations';

type GrowthTab = 'habits' | 'goals' | 'affirmations' | 'wins' | 'letters';

export const GrowthCornerPage: React.FC = () => {
  const {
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
    letters,
    saveLetter,
    deleteLetter,
    requestConfirm,
    showToast,
  } = useDiary();

  const [tab, setTab] = useState<GrowthTab>('habits');
  const todayStr = getTodayDateStr();

  // Habit state
  const [habitName, setHabitName] = useState('');
  const [habitIcon, setHabitIcon] = useState('🌷');
  const [habitColor, setHabitColor] = useState('#D96B8A');
  const [habitView, setHabitView] = useState<'weekly' | 'monthly'>('weekly');
  const weekDates = useMemo(() => getWeekDates(todayStr), [todayStr]);
  const monthCells = useMemo(() => {
    const now = new Date();
    return getMonthDaysGrid(now.getFullYear(), now.getMonth());
  }, []);

  // Goal state
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDesc, setGoalDesc] = useState('');
  const [goalCat, setGoalCat] = useState<GoalCategory>('personal');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalFilter, setGoalFilter] = useState<GoalCategory | 'all'>('all');
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);

  // Affirmation state
  const [affText, setAffText] = useState('');

  // Win state
  const [winText, setWinText] = useState('');

  // Letter state
  const [letterTitle, setLetterTitle] = useState('');
  const [letterBody, setLetterBody] = useState('');
  const [letterOpenDate, setLetterOpenDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [openedLetterId, setOpenedLetterId] = useState<string | null>(null);

  const habitChartData = useMemo(() => {
    return weekDates.map((d) => ({
      day: new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' }),
      completed: habits.filter((h) => h.completedDates.includes(d)).length,
    }));
  }, [habits, weekDates]);

  const handleAddHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitName.trim()) return;
    await saveHabit({
      id: generateId('hab'),
      name: habitName.trim(),
      icon: habitIcon,
      color: habitColor,
      targetPerWeek: 5,
      completedDates: [],
      createdAt: new Date().toISOString(),
    });
    setHabitName('');
    showToast('Gentle habit added 🌱');
  };

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    const existing = editingGoalId ? goals.find((g) => g.id === editingGoalId) : undefined;
    const item: GoalItem = {
      id: existing?.id || generateId('goal'),
      title: goalTitle.trim(),
      description: goalDesc.trim(),
      category: goalCat,
      targetDate: goalTarget || undefined,
      completed: existing?.completed || false,
      completedAt: existing?.completedAt,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    await saveGoal(item);
    setGoalTitle('');
    setGoalDesc('');
    setGoalTarget('');
    setEditingGoalId(null);
    showToast(existing ? 'Goal updated ✨' : 'Dream saved 🌟');
  };

  const handleAddAffirmation = async (e: React.FormEvent) => {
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
    showToast('Affirmation added to your collection 💖');
  };

  const handleAddWin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!winText.trim()) return;
    await saveWin({
      id: generateId('win'),
      date: todayStr,
      text: winText.trim(),
      createdAt: new Date().toISOString(),
    });
    setWinText('');
    showToast('Yay!! Celebrated your win 🎉');
  };

  const handleSendLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!letterTitle.trim() || !letterBody.trim()) {
      showToast('Write a title and message to your future self 💌', 'info');
      return;
    }
    await saveLetter({
      id: generateId('let'),
      title: letterTitle.trim(),
      body: letterBody.trim(),
      writtenDate: todayStr,
      openDate: letterOpenDate,
      createdAt: new Date().toISOString(),
    });
    setLetterTitle('');
    setLetterBody('');
    showToast(`Letter sealed until ${formatReadableDate(letterOpenDate)} 💌`);
  };

  const filteredGoals = useMemo(
    () => goals.filter((g) => (goalFilter === 'all' ? true : g.category === goalFilter)),
    [goals, goalFilter]
  );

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

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-hand text-4xl font-bold flex items-center gap-2">
            <span>My Growth Corner</span>
            <StickerGraphic stickerId="daisy" size={34} />
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Gentle, encouraging growth at your own pace—never hustling, always blooming.
          </p>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'habits' as GrowthTab, label: 'Habit Tracker', icon: Sprout },
          { id: 'goals' as GrowthTab, label: 'Goals & Dreams', icon: Target },
          { id: 'affirmations' as GrowthTab, label: 'Affirmations', icon: Sparkles },
          { id: 'wins' as GrowthTab, label: 'Wins of the Day', icon: Trophy },
          { id: 'letters' as GrowthTab, label: 'Future Self Letters', icon: MailOpen },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition ${
                active
                  ? 'bg-[var(--accent)] text-white shadow-sm'
                  : 'bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-[var(--accent-soft)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB A: HABIT TRACKER */}
      {tab === 'habits' && (
        <div className="space-y-5">
          <form onSubmit={handleAddHabit} className="diary-card p-5 flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">New Cozy Habit</label>
              <input
                type="text"
                value={habitName}
                onChange={(e) => setHabitName(e.target.value)}
                placeholder="e.g., Morning stretch, Drink tea, 10 pages reading..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Icon</label>
              <select
                value={habitIcon}
                onChange={(e) => setHabitIcon(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              >
                {['🌷', '💧', '📖', '🧘‍♀️', '🍵', '☀️', '🌙', '✍️', '🎧', '🍓'].map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Color</label>
              <input
                type="color"
                value={habitColor}
                onChange={(e) => setHabitColor(e.target.value)}
                className="w-11 h-10 rounded-xl border border-[var(--border-color)] cursor-pointer"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Habit
            </button>
          </form>

          <div className="diary-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="font-hand text-2xl font-bold">Your Daily Habits</h2>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setHabitView('weekly')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold ${
                    habitView === 'weekly' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-card-alt)]'
                  }`}
                >
                  Weekly View
                </button>
                <button
                  onClick={() => setHabitView('monthly')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold ${
                    habitView === 'monthly' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-card-alt)]'
                  }`}
                >
                  Monthly View
                </button>
              </div>
            </div>

            {habits.length === 0 ? (
              <div className="text-center py-8 text-sm text-[var(--text-muted)]">
                Add one gentle habit above—small rituals make days feel grounding 🌱
              </div>
            ) : habitView === 'weekly' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-[var(--text-muted)] border-b border-[var(--border-color)]">
                      <th className="text-left py-2 pr-4">Habit</th>
                      {weekDates.map((d) => (
                        <th key={d} className="px-2 py-2 text-center">
                          <div>{new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' })}</div>
                          <div className="text-[10px] font-normal">{d.slice(8)}</div>
                        </th>
                      ))}
                      <th className="px-3 py-2 text-center">Streak</th>
                      <th className="py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {habits.map((h) => {
                      const streak = calculateGentleStreak(h.completedDates);
                      return (
                        <tr key={h.id} className="border-b border-[var(--border-color)]/50">
                          <td className="py-3 pr-4 font-semibold">
                            <span className="mr-2">{h.icon}</span>
                            {h.name}
                          </td>
                          {weekDates.map((d) => {
                            const done = h.completedDates.includes(d);
                            return (
                              <td key={d} className="px-2 py-3 text-center">
                                <button
                                  onClick={() => toggleHabitDate(h.id, d)}
                                  style={done ? { backgroundColor: h.color, borderColor: h.color } : undefined}
                                  className={`w-7 h-7 rounded-xl border inline-flex items-center justify-center transition ${
                                    done ? 'text-white shadow-xs' : 'border-[var(--border-color)] hover:bg-[var(--bg-card-alt)]'
                                  }`}
                                >
                                  {done && <Check className="w-4 h-4" />}
                                </button>
                              </td>
                            );
                          })}
                          <td className="px-3 py-3 text-center text-xs font-bold text-[var(--accent)]">
                            {streak}d
                          </td>
                          <td className="py-3 text-right">
                            <button
                              onClick={() =>
                                requestConfirm({
                                  title: 'Delete habit?',
                                  message: `Remove "${h.name}" from your tracker?`,
                                  onConfirm: () => deleteHabit(h.id),
                                })
                              }
                              className="p-1.5 text-[var(--text-muted)] hover:text-rose-500"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="space-y-4">
                {habits.map((h) => (
                  <div key={h.id} className="p-4 rounded-2xl bg-[var(--bg-page)]/40 border border-[var(--border-color)]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-sm">
                        {h.icon} {h.name}
                      </span>
                      <span className="text-xs text-[var(--text-muted)]">
                        {h.completedDates.length} total check-ins
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {monthCells.map((c, i) => {
                        if (!c.dateStr) return <div key={i} className="h-7" />;
                        const done = h.completedDates.includes(c.dateStr);
                        return (
                          <button
                            key={c.dateStr}
                            onClick={() => toggleHabitDate(h.id, c.dateStr!)}
                            style={done ? { backgroundColor: h.color, color: '#fff' } : undefined}
                            className={`h-7 rounded-lg text-[11px] font-semibold border transition ${
                              done ? 'border-transparent' : 'border-[var(--border-color)] bg-[var(--bg-card)]'
                            }`}
                          >
                            {c.day}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {habits.length > 0 && (
            <div className="diary-card p-5">
              <h3 className="font-hand text-2xl font-bold mb-2">This Week&apos;s Habit Momentum</h3>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={habitChartData}>
                    <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="completed" fill="var(--accent)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB B: GOALS & DREAMS */}
      {tab === 'goals' && (
        <div className="space-y-5">
          <form onSubmit={handleSaveGoal} className="diary-card p-5 space-y-3">
            <h2 className="font-hand text-2xl font-bold">
              {editingGoalId ? 'Edit Goal / Dream' : 'Add a Goal or Bucket List Dream'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="What dream or goal are you nurturing?"
                className="md:col-span-2 px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
                required
              />
              <select
                value={goalCat}
                onChange={(e) => setGoalCat(e.target.value as GoalCategory)}
                className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              >
                {GOAL_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              <input
                type="text"
                value={goalDesc}
                onChange={(e) => setGoalDesc(e.target.value)}
                placeholder="Why this matters to me (optional)..."
                className="md:col-span-2 px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
              <input
                type="date"
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              {editingGoalId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingGoalId(null);
                    setGoalTitle('');
                    setGoalDesc('');
                    setGoalTarget('');
                  }}
                  className="px-4 py-2 rounded-xl border border-[var(--border-color)] text-xs font-bold"
                >
                  Cancel Edit
                </button>
              )}
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold"
              >
                {editingGoalId ? 'Update Goal' : 'Save Goal'}
              </button>
            </div>
          </form>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setGoalFilter('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                goalFilter === 'all' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-card)] border border-[var(--border-color)]'
              }`}
            >
              All ({goals.length})
            </button>
            {GOAL_CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setGoalFilter(c.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                  goalFilter === c.id ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-card)] border border-[var(--border-color)]'
                }`}
              >
                {c.emoji} {c.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGoals.length === 0 ? (
              <div className="md:col-span-2 diary-card p-8 text-center text-sm text-[var(--text-muted)]">
                Add short-term intentions, academic goals, career dreams, or bucket list wishes ✨
              </div>
            ) : (
              filteredGoals.map((g) => {
                const cat = GOAL_CATEGORIES.find((c) => c.id === g.category);
                return (
                  <div key={g.id} className="diary-card p-5 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() =>
                          saveGoal({
                            ...g,
                            completed: !g.completed,
                            completedAt: !g.completed ? todayStr : undefined,
                          })
                        }
                        className={`mt-1 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition ${
                          g.completed
                            ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                            : 'border-[var(--secondary)]'
                        }`}
                      >
                        {g.completed && <Check className="w-4 h-4" />}
                      </button>
                      <div>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--bg-card-alt)] text-[var(--secondary)]">
                          {cat?.emoji} {cat?.label}
                        </span>
                        <h3 className={`font-bold text-base mt-1 ${g.completed ? 'line-through text-[var(--text-muted)]' : ''}`}>
                          {g.title}
                        </h3>
                        {g.description && <p className="text-xs text-[var(--text-muted)] mt-1">{g.description}</p>}
                        {g.targetDate && (
                          <p className="text-[11px] text-[var(--accent)] mt-1.5">
                            Target: {formatShortDate(g.targetDate)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          setEditingGoalId(g.id);
                          setGoalTitle(g.title);
                          setGoalDesc(g.description);
                          setGoalCat(g.category);
                          setGoalTarget(g.targetDate || '');
                        }}
                        className="p-1.5 rounded-lg hover:bg-[var(--accent-soft)] text-[var(--text-muted)]"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          requestConfirm({
                            title: 'Delete this goal?',
                            message: `Remove "${g.title}"?`,
                            onConfirm: () => deleteGoal(g.id),
                          })
                        }
                        className="p-1.5 rounded-lg hover:bg-rose-100 text-[var(--text-muted)] hover:text-rose-500"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB C: AFFIRMATIONS */}
      {tab === 'affirmations' && (
        <div className="space-y-5">
          <form onSubmit={handleAddAffirmation} className="diary-card p-5 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={affText}
              onChange={(e) => setAffText(e.target.value)}
              placeholder="Write a kind affirmation to remind yourself of..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold shrink-0"
            >
              Add Affirmation
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedAffirmations.map((aff) => (
              <div key={aff.id} className="diary-card p-5 flex flex-col justify-between bg-[var(--bg-card-alt)]/45">
                <p className="font-hand text-2xl leading-snug text-[var(--text-main)] mb-4">
                  &ldquo;{aff.text}&rdquo;
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)]/60">
                  <button
                    onClick={() =>
                      saveAffirmation({
                        ...aff,
                        id: aff.id.startsWith('builtin-') ? generateId('aff') : aff.id,
                        isFavorite: !aff.isFavorite,
                        createdAt: aff.createdAt || new Date().toISOString(),
                      })
                    }
                    className={`flex items-center gap-1 text-xs font-bold ${
                      aff.isFavorite ? 'text-rose-500' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${aff.isFavorite ? 'fill-current' : ''}`} />
                    <span>{aff.isFavorite ? 'Favourited' : 'Favourite'}</span>
                  </button>
                  {aff.isCustom && (
                    <button
                      onClick={() => deleteAffirmation(aff.id)}
                      className="text-xs text-[var(--text-muted)] hover:text-rose-500"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB D: WINS OF THE DAY */}
      {tab === 'wins' && (
        <div className="space-y-5">
          <form onSubmit={handleAddWin} className="diary-card p-5 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={winText}
              onChange={(e) => setWinText(e.target.value)}
              placeholder="Celebrate a tiny win today—made your bed, sent an email, rested..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold flex items-center gap-2 shrink-0"
            >
              <Award className="w-4 h-4" /> Celebrate Win
            </button>
          </form>

          {wins.length === 0 ? (
            <div className="diary-card p-10 text-center text-sm text-[var(--text-muted)]">
              Every tiny win deserves confetti! Log your first small victory above 🎉
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {wins.map((w) => (
                <div key={w.id} className="diary-card p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center text-lg">
                      🏆
                    </div>
                    <div>
                      <div className="font-bold text-sm">{w.text}</div>
                      <div className="text-xs text-[var(--text-muted)]">{formatReadableDate(w.date)}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteWin(w.id)}
                    className="p-1.5 text-[var(--text-muted)] hover:text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB E: FUTURE SELF LETTERS */}
      {tab === 'letters' && (
        <div className="space-y-6">
          <form onSubmit={handleSendLetter} className="diary-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-hand text-3xl font-bold">Write a Letter to Your Future Self 💌</h2>
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-[var(--text-muted)]">Revisit Date:</label>
                <input
                  type="date"
                  value={letterOpenDate}
                  onChange={(e) => setLetterOpenDate(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-xs font-bold outline-none"
                />
              </div>
            </div>

            <input
              type="text"
              value={letterTitle}
              onChange={(e) => setLetterTitle(e.target.value)}
              placeholder="Letter subject (e.g., Dear Future Me on my birthday...)"
              className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm font-bold outline-none focus:border-[var(--accent)]"
            />
            <textarea
              rows={5}
              value={letterBody}
              onChange={(e) => setLetterBody(e.target.value)}
              placeholder="Pour encouragement, hopes, and reminders into this envelope..."
              className="w-full px-4 py-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)] paper-lined leading-8"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold shadow-sm"
              >
                Seal Envelope 💌
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {letters.length === 0 ? (
              <div className="md:col-span-2 diary-card p-8 text-center text-sm text-[var(--text-muted)]">
                Your sealed time-capsule letters will wait gently here until their revisit date.
              </div>
            ) : (
              letters.map((l) => {
                const isReady = l.openDate <= todayStr;
                const isOpen = openedLetterId === l.id;
                return (
                  <div key={l.id} className="diary-card p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isReady
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                          }`}
                        >
                          {isReady ? <MailOpen className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                          {isReady ? 'Ready to Open!' : `Sealed until ${formatReadableDate(l.openDate)}`}
                        </span>
                        <h3 className="font-hand text-2xl font-bold mt-1">{l.title}</h3>
                        <p className="text-xs text-[var(--text-muted)]">
                          Written on {formatReadableDate(l.writtenDate)}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          requestConfirm({
                            title: 'Delete future letter?',
                            message: 'This sealed letter will be permanently deleted.',
                            onConfirm: () => deleteLetter(l.id),
                          })
                        }
                        className="p-1.5 text-[var(--text-muted)] hover:text-rose-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {isOpen ? (
                      <div className="p-4 rounded-2xl bg-[var(--bg-card-alt)]/70 border border-[var(--border-color)] text-sm whitespace-pre-line leading-relaxed">
                        {l.body}
                        <div className="mt-3 text-right">
                          <button
                            onClick={() => setOpenedLetterId(null)}
                            className="text-xs font-bold text-[var(--accent)] hover:underline"
                          >
                            Fold Letter Back
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          if (!isReady) {
                            requestConfirm({
                              title: 'Open early?',
                              message: `This letter is scheduled for ${formatReadableDate(l.openDate)}. Would you like to peek early anyway?`,
                              confirmLabel: 'Open Now',
                              onConfirm: () => setOpenedLetterId(l.id),
                            });
                          } else {
                            setOpenedLetterId(l.id);
                          }
                        }}
                        className="w-full py-2.5 rounded-xl bg-[var(--accent-soft)] hover:bg-[var(--accent)] hover:text-white text-[var(--accent)] text-xs font-bold transition"
                      >
                        {isReady ? 'Open Letter 💌' : 'Preview / Open Early'}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
