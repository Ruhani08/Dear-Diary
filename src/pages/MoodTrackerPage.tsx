import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChevronLeft, ChevronRight, HeartHandshake, Plus, Trash2 } from 'lucide-react';
import { MOOD_MAP, MOODS } from '../data/constants';
import { useDiary } from '../context/DiaryContext';
import type { MoodId } from '../types/diary';
import {
  formatReadableDate,
  formatShortDate,
  generateId,
  getMonthDaysGrid,
  getTodayDateStr,
} from '../utils/dateUtils';
import { MoodIllustration, StickerGraphic } from '../components/common/Decorations';

export const MoodTrackerPage: React.FC = () => {
  const { moodLogs, entries, saveMoodLog, deleteMoodLog, requestConfirm, showToast } = useDiary();

  const todayStr = getTodayDateStr();
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedMood, setSelectedMood] = useState<MoodId>('peaceful');
  const [note, setNote] = useState('');
  const [intensity, setIntensity] = useState(4);

  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());

  // Combine moodLogs and entry moods by date (moodLogs take precedence for explicit check-ins)
  const combinedLogs = useMemo(() => {
    const byDate = new Map<string, { mood: MoodId; note: string; date: string; source: 'log' | 'entry' }>();
    for (const e of entries) {
      if (!byDate.has(e.date)) {
        byDate.set(e.date, { mood: e.mood, note: e.title, date: e.date, source: 'entry' });
      }
    }
    for (const m of moodLogs) {
      byDate.set(m.date, { mood: m.mood, note: m.note, date: m.date, source: 'log' });
    }
    return byDate;
  }, [moodLogs, entries]);

  const monthCells = useMemo(() => getMonthDaysGrid(calYear, calMonth), [calYear, calMonth]);

  const distributionData = useMemo(() => {
    const counts: Partial<Record<MoodId, number>> = {};
    for (const item of combinedLogs.values()) {
      counts[item.mood] = (counts[item.mood] || 0) + 1;
    }
    return MOODS.filter((m) => (counts[m.id] || 0) > 0).map((m) => ({
      name: m.label,
      value: counts[m.id] || 0,
      color: m.color,
      emoji: m.emoji,
    }));
  }, [combinedLogs]);

  // Last 14 days pattern
  const patternData = useMemo(() => {
    const list: { label: string; moodScore: number; moodName: string }[] = [];
    const base = new Date(todayStr + 'T12:00:00');
    const scoreMap: Record<MoodId, number> = {
      excited: 5,
      happy: 5,
      loved: 5,
      grateful: 4.5,
      motivated: 4,
      peaceful: 4,
      neutral: 3,
      confused: 2.5,
      tired: 2,
      anxious: 2,
      overwhelmed: 1.5,
      sad: 1.5,
    };
    for (let i = 13; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(base.getDate() - i);
      const ds = d.toISOString().slice(0, 10);
      const found = combinedLogs.get(ds);
      list.push({
        label: formatShortDate(ds),
        moodScore: found ? scoreMap[found.mood] : 0,
        moodName: found ? MOOD_MAP[found.mood].label : 'No log',
      });
    }
    return list;
  }, [combinedLogs, todayStr]);

  const handleSaveMood = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveMoodLog({
      id: generateId('mood'),
      date: selectedDate,
      mood: selectedMood,
      note: note.trim(),
      intensity,
      createdAt: new Date().toISOString(),
    });
    setNote('');
    showToast(`Mood saved for ${formatShortDate(selectedDate)} ${MOOD_MAP[selectedMood].emoji}`);
  };

  const prevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };
  const nextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const activeMoodDef = MOOD_MAP[selectedMood];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-hand text-4xl font-bold flex items-center gap-2">
            <span>Mood Tracker</span>
            <StickerGraphic stickerId="butterfly" size={34} />
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Track your emotional weather gently—every single emotion is valid and welcome here.
          </p>
        </div>
        <div className="px-4 py-2 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] text-xs font-semibold text-[var(--secondary)] flex items-center gap-2">
          <HeartHandshake className="w-4 h-4 text-[var(--accent)]" />
          <span>No judgment, only understanding 🌷</span>
        </div>
      </div>

      {/* Mood Check-in Card */}
      <form onSubmit={handleSaveMood} className="diary-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-hand text-2xl font-bold">How are you feeling?</h2>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-xs font-bold outline-none"
          />
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
          {MOODS.map((m) => {
            const isSelected = selectedMood === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMood(m.id)}
                className={`p-3 rounded-2xl border text-center transition flex flex-col items-center gap-1.5 ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] shadow-sm scale-[1.03]'
                    : 'border-[var(--border-color)] bg-[var(--bg-page)]/40 hover:bg-[var(--bg-card-alt)]'
                }`}
              >
                <MoodIllustration mood={m.id} size={40} />
                <span className="text-xs font-bold text-[var(--text-main)]">
                  {m.emoji} {m.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Gentle Validating Message */}
        <div className="p-3.5 rounded-2xl bg-[var(--bg-card-alt)]/70 border border-[var(--border-color)] flex items-center gap-3">
          <MoodIllustration mood={selectedMood} size={36} />
          <p className="text-sm text-[var(--text-main)]">
            <strong className="text-[var(--accent)]">{activeMoodDef.label}:</strong> {activeMoodDef.affirmation}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="md:col-span-2">
            <label className="text-xs font-bold text-[var(--text-muted)] block mb-1.5">
              Add a note explaining your mood (optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What brought this feeling today?..."
              className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Depth</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setIntensity(lvl)}
                    className={`w-7 h-7 rounded-lg text-xs font-bold transition ${
                      lvl <= intensity
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--bg-card-alt)] text-[var(--text-muted)]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold flex items-center gap-1.5 shadow-sm transition"
            >
              <Plus className="w-4 h-4" /> Log Mood
            </button>
          </div>
        </div>
      </form>

      {/* Monthly Mood Calendar + Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Calendar */}
        <div className="diary-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-hand text-2xl font-bold">
              {new Date(calYear, calMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex gap-1">
              <button
                onClick={prevMonth}
                className="p-1.5 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextMonth}
                className="p-1.5 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-[var(--text-muted)] mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {monthCells.map((cell, i) => {
              if (!cell.dateStr) return <div key={i} className="h-12" />;
              const info = combinedLogs.get(cell.dateStr);
              const def = info ? MOOD_MAP[info.mood] : null;
              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr!)}
                  title={def ? `${cell.dateStr}: ${def.label}` : cell.dateStr}
                  style={def ? { backgroundColor: def.bgSoft } : undefined}
                  className={`h-12 rounded-xl border text-xs flex flex-col items-center justify-center transition ${
                    selectedDate === cell.dateStr
                      ? 'border-[var(--accent)] ring-2 ring-[var(--accent-soft)]'
                      : 'border-[var(--border-color)]/70'
                  }`}
                >
                  <span className="text-[10px] font-bold text-slate-600">{cell.day}</span>
                  <span className="text-base leading-none">{def ? def.emoji : '·'}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mood Distribution Chart */}
        <div className="diary-card p-5 flex flex-col">
          <h2 className="font-hand text-2xl font-bold mb-1">Mood Distribution</h2>
          <p className="text-xs text-[var(--text-muted)] mb-3">
            Based on {combinedLogs.size} {combinedLogs.size === 1 ? 'day' : 'days'} logged
          </p>

          {distributionData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center text-sm text-[var(--text-muted)]">
              <StickerGraphic stickerId="cloud" size={44} />
              <p className="mt-2">Log your first mood above to see your real mood distribution chart 🌸</p>
            </div>
          ) : (
            <div className="flex-1 min-h-[240px] flex flex-col sm:flex-row items-center gap-4">
              <div className="w-full sm:w-1/2 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={45}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {distributionData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full sm:w-1/2 space-y-1.5 max-h-56 overflow-y-auto">
                {distributionData.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-xs px-2 py-1 rounded-lg bg-[var(--bg-page)]/60">
                    <span className="flex items-center gap-2 font-semibold">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                      {d.emoji} {d.name}
                    </span>
                    <span className="font-bold">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 14-Day Mood Pattern */}
      <div className="diary-card p-5">
        <h2 className="font-hand text-2xl font-bold mb-1">Recent 14-Day Emotional Rhythm</h2>
        <p className="text-xs text-[var(--text-muted)] mb-4">
          A gentle visual check of your recent mood logs (days without logs appear blank)
        </p>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={patternData}>
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis hide domain={[0, 5.5]} />
              <Tooltip
                formatter={(_val, _name, props) => [props?.payload?.moodName || '', 'Mood']}
              />
              <Bar dataKey="moodScore" fill="var(--accent)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Mood History List */}
      <div className="diary-card p-5">
        <h2 className="font-hand text-2xl font-bold mb-3">Mood Check-in History</h2>
        {moodLogs.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] py-4 text-center">
            Your individual mood notes will appear here as you log them.
          </p>
        ) : (
          <div className="space-y-2.5">
            {moodLogs.map((log) => {
              const def = MOOD_MAP[log.mood];
              return (
                <div
                  key={log.id}
                  className="p-3.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)]/40 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <MoodIllustration mood={log.mood} size={38} />
                    <div>
                      <div className="text-sm font-bold flex items-center gap-2">
                        <span>
                          {def?.emoji} {def?.label}
                        </span>
                        <span className="text-xs font-normal text-[var(--text-muted)]">
                          • {formatReadableDate(log.date)}
                        </span>
                      </div>
                      {log.note && <p className="text-xs text-[var(--text-muted)] mt-0.5">{log.note}</p>}
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      requestConfirm({
                        title: 'Remove mood check-in?',
                        message: 'Are you sure you want to delete this mood log?',
                        onConfirm: () => deleteMoodLog(log.id),
                      })
                    }
                    className="p-2 rounded-xl hover:bg-rose-100 text-[var(--text-muted)] hover:text-rose-500 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
