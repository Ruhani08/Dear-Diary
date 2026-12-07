import React, { useMemo, useRef, useState } from 'react';
import { BookHeart, ImagePlus, Sparkles } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { MOODS, PAGE_COLORS } from '../../data/constants';
import { useDiary } from '../../context/DiaryContext';
import type { MoodId } from '../../types/diary';
import { getTodayDateStr } from '../../utils/dateUtils';
import { generateOptionalMonthlySummary } from '../../utils/gentleAi';
import { processImageFile } from '../../utils/imageUtils';
import { validateImageFile } from '../../utils/mediaValidation';
import { WeeklyRecapPage } from '../WeeklyRecapPage';

export const ChaptersWrappedPage: React.FC = () => {
  const {
    entries,
    memories,
    soundtracks,
    wins,
    moodLogs,
    monthlyChapters,
    saveMonthlyChapter,
    showToast,
  } = useDiary();

  const todayStr = getTodayDateStr();
  const [selectedYear, setSelectedYear] = useState(todayStr.slice(0, 4));
  const [selectedMonth, setSelectedMonth] = useState(todayStr.slice(0, 7));
  const [aiSummary, setAiSummary] = useState('');

  const existingChapter = monthlyChapters.find((c) => c.monthKey === selectedMonth);
  const [chapterTitle, setChapterTitle] = useState(existingChapter?.title || '');
  const [chapterColor, setChapterColor] = useState(existingChapter?.coverColor || '#FFF3F6');
  const [chapterReflection, setChapterReflection] = useState(existingChapter?.reflection || '');
  const [chapterCoverImg, setChapterCoverImg] = useState<string | undefined>(existingChapter?.coverImage);
  const coverRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setChapterTitle(existingChapter?.title || '');
    setChapterColor(existingChapter?.coverColor || '#FFF3F6');
    setChapterReflection(existingChapter?.reflection || '');
    setChapterCoverImg(existingChapter?.coverImage);
    setAiSummary('');
  }, [selectedMonth, existingChapter]);

  // Month Chapter Data
  const monthEntries = useMemo(
    () => entries.filter((e) => e.date.startsWith(selectedMonth)),
    [entries, selectedMonth]
  );
  const monthMemories = useMemo(
    () => memories.filter((m) => m.date.startsWith(selectedMonth)),
    [memories, selectedMonth]
  );

  // Year Wrapped Data
  const wrapped = useMemo(() => {
    const yEntries = entries.filter((e) => e.date.startsWith(selectedYear));
    const yMemories = memories.filter((m) => m.date.startsWith(selectedYear));
    const ySongs = soundtracks.filter((s) => s.date.startsWith(selectedYear));
    const yWins = wins.filter((w) => w.date.startsWith(selectedYear));
    const yMoods = moodLogs.filter((m) => m.date.startsWith(selectedYear));

    const photos = [
      ...yEntries.flatMap((e) => e.photos.map((p) => p.dataUrl)),
      ...yMemories.flatMap((m) => m.photos),
    ];

    const milestones = yMemories.filter((m) => m.category === 'milestone' || m.category === 'achievement');
    const favorites = yEntries.filter((e) => e.isFavorite);

    const moodCounts: Partial<Record<MoodId, number>> = {};
    for (const m of yMoods) moodCounts[m.mood] = (moodCounts[m.mood] || 0) + 1;
    for (const e of yEntries) {
      if (!yMoods.some((m) => m.date === e.date)) moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1;
    }
    const moodChart = MOODS.filter((m) => (moodCounts[m.id] || 0) > 0).map((m) => ({
      name: `${m.emoji} ${m.label}`,
      value: moodCounts[m.id] || 0,
      color: m.color,
    }));

    return { yEntries, yMemories, ySongs, yWins, photos, milestones, favorites, moodChart };
  }, [entries, memories, soundtracks, wins, moodLogs, selectedYear]);

  const handleSaveChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveMonthlyChapter({
      id: selectedMonth,
      monthKey: selectedMonth,
      title: chapterTitle.trim() || `Chapter ${selectedMonth}`,
      coverColor: chapterColor,
      coverImage: chapterCoverImg,
      reflection: chapterReflection.trim(),
      createdAt: existingChapter?.createdAt || new Date().toISOString(),
    });
    showToast('Monthly Chapter saved 📖');
  };

  const monthLabel = new Date(selectedMonth + '-15T12:00:00').toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-8">
      {/* MONTHLY CHAPTERS */}
      <section className="diary-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-hand text-3xl font-bold flex items-center gap-2">
              <BookHeart className="w-5 h-5 text-[var(--accent)]" />
              <span>Monthly Chapters — {monthLabel}</span>
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Give each month its own scrapbook cover, memory count, and optional summary.
            </p>
          </div>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-xs font-bold"
          />
        </div>

        <form onSubmit={handleSaveChapter} className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div
            style={{ backgroundColor: chapterColor }}
            className="md:col-span-4 p-5 rounded-2xl border border-[var(--border-color)] text-slate-800 space-y-2 min-h-[190px] flex flex-col justify-between"
          >
            {chapterCoverImg && (
              <img src={chapterCoverImg} alt="Chapter cover" className="w-full h-28 object-cover rounded-xl" />
            )}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                Chapter • {monthLabel}
              </div>
              <div className="font-hand text-3xl font-bold">{chapterTitle || 'My Cozy Chapter'}</div>
            </div>
            <div className="text-[11px] text-slate-600">
              {monthEntries.length} entries • {monthMemories.length} memories
            </div>
          </div>

          <div className="md:col-span-8 space-y-3">
            <input
              type="text"
              value={chapterTitle}
              onChange={(e) => setChapterTitle(e.target.value)}
              placeholder="Give this month a chapter title (e.g., Soft Autumn & New Beginnings)..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm font-bold outline-none"
            />
            <textarea
              rows={3}
              value={chapterReflection}
              onChange={(e) => setChapterReflection(e.target.value)}
              placeholder="Personal reflection on this month's chapter..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {PAGE_COLORS.slice(0, 5).map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setChapterColor(c.value)}
                    style={{ backgroundColor: c.value }}
                    className={`w-6 h-6 rounded-full border-2 ${chapterColor === c.value ? 'border-[var(--accent)]' : 'border-black/15'}`}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => coverRef.current?.click()}
                  className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] text-xs font-bold flex items-center gap-1"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[var(--accent)]" /> Cover Photo
                </button>
                <input
                  ref={coverRef}
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f && !validateImageFile(f)) setChapterCoverImg(await processImageFile(f, 700));
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => setAiSummary(generateOptionalMonthlySummary(monthEntries, monthLabel))}
                  className="px-3 py-1.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Gentle Summary
                </button>
              </div>
              <button type="submit" className="px-5 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold">
                Save Chapter
              </button>
            </div>
            {aiSummary && (
              <div className="p-3 rounded-xl bg-[var(--bg-card-alt)]/60 text-xs italic">
                {aiSummary}
              </div>
            )}
          </div>
        </form>
      </section>

      {/* MY YEAR WRAPPED */}
      <section className="diary-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-hand text-4xl font-bold flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-[var(--accent)]" />
              <span>My Year Wrapped — {selectedYear}</span>
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Your annual personal story—built strictly from the entries, memories, songs, and wins you saved.
            </p>
          </div>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-xs font-bold"
          >
            {[0, 1, 2, 3].map((offset) => {
              const yr = String(Number(todayStr.slice(0, 4)) - offset);
              return (
                <option key={yr} value={yr}>{yr}</option>
              );
            })}
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          {[
            { label: 'Diary Entries', val: wrapped.yEntries.length },
            { label: 'Memories Saved', val: wrapped.yMemories.length },
            { label: 'Photos Kept', val: wrapped.photos.length },
            { label: 'Milestones', val: wrapped.milestones.length + wrapped.yWins.length },
            { label: 'Songs Saved', val: wrapped.ySongs.length },
          ].map((stat) => (
            <div key={stat.label} className="p-3.5 rounded-2xl bg-[var(--bg-card-alt)]/55 border border-[var(--border-color)]">
              <div className="font-hand text-4xl font-bold text-[var(--accent)]">{stat.val}</div>
              <div className="text-[11px] font-semibold text-[var(--text-muted)]">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div>
            <h3 className="font-hand text-2xl font-bold mb-2">Annual Mood Palette</h3>
            {wrapped.moodChart.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-6">No moods logged in {selectedYear} yet.</p>
            ) : (
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={wrapped.moodChart} dataKey="value" nameKey="name" innerRadius={40} outerRadius={75} paddingAngle={3}>
                      {wrapped.moodChart.map((d, i) => (
                        <Cell key={i} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="font-hand text-2xl font-bold">Favourite Moments &amp; Soundtrack Highlights</h3>
            {wrapped.favorites.slice(0, 3).map((e) => (
              <div key={e.id} className="p-3 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)] text-xs">
                💖 <strong>{e.title || e.date}</strong>
              </div>
            ))}
            {wrapped.ySongs.slice(0, 3).map((s) => (
              <div key={s.id} className="p-3 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)] text-xs">
                🎧 <strong>{s.songTitle}</strong> — {s.artist}
              </div>
            ))}
            {wrapped.favorites.length === 0 && wrapped.ySongs.length === 0 && (
              <p className="text-xs text-[var(--text-muted)]">Favourite entries &amp; songs from {selectedYear} will shine here ✨</p>
            )}
          </div>
        </div>
      </section>

      {/* Weekly & Monthly Reflections */}
      <WeeklyRecapPage />
    </div>
  );
};
