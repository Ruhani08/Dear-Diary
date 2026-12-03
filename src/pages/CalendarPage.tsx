import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, PenLine, Search } from 'lucide-react';
import { ENTRY_CATEGORIES, MOOD_MAP, MOODS, TEMPLATE_MAP } from '../data/constants';
import { useDiary } from '../context/DiaryContext';
import type { EntryCategory, MoodId } from '../types/diary';
import { formatReadableDate, getMonthDaysGrid, getTodayDateStr } from '../utils/dateUtils';
import { stripHtml } from '../utils/imageUtils';
import { StickerGraphic } from '../components/common/Decorations';

export const CalendarPage: React.FC = () => {
  const { entries, moodLogs, openEntryById, startNewEntryForDate } = useDiary();

  const todayStr = getTodayDateStr();
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [month, setMonth] = useState(() => new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState(todayStr);

  // Search & filter state
  const [search, setSearch] = useState('');
  const [moodFilter, setMoodFilter] = useState<MoodId | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<EntryCategory | 'all'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const cells = useMemo(() => getMonthDaysGrid(year, month), [year, month]);

  const entriesByDate = useMemo(() => {
    const map: Record<string, typeof entries> = {};
    for (const e of entries) {
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    }
    return map;
  }, [entries]);

  const moodByDate = useMemo(() => {
    const map: Record<string, MoodId> = {};
    for (const e of entries) map[e.date] = e.mood;
    for (const m of moodLogs) map[m.date] = m.mood;
    return map;
  }, [entries, moodLogs]);

  const selectedDateEntries = entriesByDate[selectedDate] || [];

  const filteredTimeline = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries
      .filter((e) => (moodFilter === 'all' ? true : e.mood === moodFilter))
      .filter((e) => (categoryFilter === 'all' ? true : e.category === categoryFilter))
      .filter((e) => (dateFrom ? e.date >= dateFrom : true))
      .filter((e) => (dateTo ? e.date <= dateTo : true))
      .filter((e) => {
        if (!q) return true;
        return (
          e.title.toLowerCase().includes(q) ||
          e.tags.some((t) => t.toLowerCase().includes(q)) ||
          stripHtml(e.contentHtml).toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [entries, search, moodFilter, categoryFilter, dateFrom, dateTo]);

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };
  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="font-hand text-4xl font-bold flex items-center gap-2">
          <span>Calendar & Journal History</span>
          <StickerGraphic stickerId="moon" size={32} />
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Click any date to revisit a memory or write a diary page for a previous day.
        </p>
      </div>

      {/* Calendar + Selected Day Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 diary-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-hand text-3xl font-bold">
              {new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex gap-1.5">
              <button
                onClick={prevMonth}
                className="p-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  const now = new Date();
                  setYear(now.getFullYear());
                  setMonth(now.getMonth());
                  setSelectedDate(todayStr);
                }}
                className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] text-xs font-bold hover:bg-[var(--accent-soft)]"
              >
                Today
              </button>
              <button
                onClick={nextMonth}
                className="p-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-[var(--text-muted)] mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {cells.map((cell, i) => {
              if (!cell.dateStr) return <div key={i} className="h-16 sm:h-20" />;
              const dayEntries = entriesByDate[cell.dateStr] || [];
              const mood = moodByDate[cell.dateStr];
              const isSelected = selectedDate === cell.dateStr;
              const isToday = todayStr === cell.dateStr;
              return (
                <button
                  key={cell.dateStr}
                  onClick={() => setSelectedDate(cell.dateStr!)}
                  className={`h-16 sm:h-20 p-1.5 rounded-2xl border flex flex-col items-center justify-between transition ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] shadow-sm'
                      : dayEntries.length > 0
                      ? 'border-[var(--border-color)] bg-[var(--bg-card-alt)]/70 hover:border-[var(--accent)]'
                      : 'border-[var(--border-color)]/60 hover:bg-[var(--bg-card-alt)]/40'
                  }`}
                >
                  <span
                    className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                      isToday ? 'bg-[var(--accent)] text-white' : ''
                    }`}
                  >
                    {cell.day}
                  </span>
                  <div className="flex items-center gap-1 text-xs">
                    {mood && <span>{MOOD_MAP[mood].emoji}</span>}
                    {dayEntries.length > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full bg-[var(--accent)] text-white text-[10px] font-bold">
                        {dayEntries.length}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Detail */}
        <div className="lg:col-span-4 diary-card p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Selected Date</div>
            <h3 className="font-hand text-3xl font-bold mt-0.5 mb-4">{formatReadableDate(selectedDate)}</h3>

            {selectedDateEntries.length === 0 ? (
              <div className="p-6 rounded-2xl border border-dashed border-[var(--border-color)] text-center space-y-2">
                <StickerGraphic stickerId="letter" size={38} className="mx-auto" />
                <p className="text-xs text-[var(--text-muted)]">
                  No diary page recorded for this date yet.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedDateEntries.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => openEntryById(e.id)}
                    className="w-full text-left p-3.5 rounded-2xl bg-[var(--bg-card-alt)]/70 border border-[var(--border-color)] hover:border-[var(--accent)] transition"
                  >
                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-1">
                      <span>{TEMPLATE_MAP[e.template]?.icon} {TEMPLATE_MAP[e.template]?.name}</span>
                      <span>{MOOD_MAP[e.mood]?.emoji}</span>
                    </div>
                    <div className="font-bold text-sm">{e.title || 'Untitled Entry'}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => startNewEntryForDate(selectedDate)}
            className="mt-5 w-full py-3 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition"
          >
            <PenLine className="w-4 h-4" />
            <span>Write Entry for {selectedDate}</span>
          </button>
        </div>
      </div>

      {/* Chronological Timeline + Search & Filters */}
      <section className="diary-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-hand text-3xl font-bold">Chronological Journal Timeline</h2>
          <span className="text-xs font-bold text-[var(--text-muted)]">
            Showing {filteredTimeline.length} of {entries.length} entries
          </span>
        </div>

        {/* Search & Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, keyword, or #tag..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-xs outline-none focus:border-[var(--accent)]"
            />
          </div>

          <select
            value={moodFilter}
            onChange={(e) => setMoodFilter(e.target.value as MoodId | 'all')}
            className="px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-xs outline-none"
          >
            <option value="all">All Moods</option>
            {MOODS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.emoji} {m.label}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as EntryCategory | 'all')}
            className="px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-xs outline-none"
          >
            <option value="all">All Categories</option>
            {ENTRY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="flex gap-1.5 items-center">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              title="From date"
              className="w-1/2 px-2 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-[11px] outline-none"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              title="To date"
              className="w-1/2 px-2 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-[11px] outline-none"
            />
          </div>
        </div>

        {/* Timeline List */}
        {filteredTimeline.length === 0 ? (
          <div className="text-center py-8 text-sm text-[var(--text-muted)]">
            No diary pages match your current filters.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTimeline.map((e) => (
              <button
                key={e.id}
                onClick={() => openEntryById(e.id)}
                className="w-full text-left p-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)]/40 hover:bg-[var(--bg-card-alt)] transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span className="font-bold text-[var(--accent)]">{formatReadableDate(e.date)}</span>
                    <span>•</span>
                    <span>{MOOD_MAP[e.mood]?.emoji} {MOOD_MAP[e.mood]?.label}</span>
                    <span>•</span>
                    <span>{e.category}</span>
                  </div>
                  <div className="font-hand text-2xl font-bold text-[var(--text-main)]">
                    {e.title || 'Untitled Page'}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] line-clamp-1">
                    {stripHtml(e.contentHtml) || e.prompts.feeling || 'No body preview'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 shrink-0">
                  {e.tags.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold">
                      #{t}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
