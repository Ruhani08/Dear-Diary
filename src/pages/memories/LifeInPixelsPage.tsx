import React, { useMemo, useRef, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, PenLine, Sparkles, X } from 'lucide-react';
import { MOOD_MAP } from '../../data/constants';
import { useDiary } from '../../context/DiaryContext';
import type { MoodId } from '../../types/diary';
import { formatReadableDate, getMonthDaysGrid, getTodayDateStr } from '../../utils/dateUtils';
import { processImageFile } from '../../utils/imageUtils';
import { validateImageFile } from '../../utils/mediaValidation';

export const LifeInPixelsPage: React.FC = () => {
  const {
    entries,
    memories,
    voiceEntries,
    moodLogs,
    dayPictures,
    wins,
    saveDayPicture,
    deleteDayPicture,
    openEntryById,
    startNewEntryForDate,
    showToast,
  } = useDiary();

  const todayStr = getTodayDateStr();
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [month, setMonth] = useState(() => new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [picCaption, setPicCaption] = useState('');

  const picInputRef = useRef<HTMLInputElement>(null);

  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
  const cells = useMemo(() => getMonthDaysGrid(year, month), [year, month]);

  const indicatorsByDate = useMemo(() => {
    const map: Record<
      string,
      {
        hasEntry: boolean;
        hasPhoto: boolean;
        hasVoice: boolean;
        hasMemory: boolean;
        hasMilestone: boolean;
        mood?: MoodId;
      }
    > = {};

    const ensure = (d: string) => {
      if (!map[d]) {
        map[d] = {
          hasEntry: false,
          hasPhoto: false,
          hasVoice: false,
          hasMemory: false,
          hasMilestone: false,
        };
      }
      return map[d];
    };

    for (const e of entries) {
      const slot = ensure(e.date);
      slot.hasEntry = true;
      slot.mood = e.mood;
      if (e.photos.length > 0) slot.hasPhoto = true;
      if ((e.voiceClips?.length || 0) > 0) slot.hasVoice = true;
    }
    for (const v of voiceEntries) {
      const slot = ensure(v.date);
      slot.hasVoice = true;
      if (!slot.mood) slot.mood = v.mood;
    }
    for (const m of memories) {
      const slot = ensure(m.date);
      slot.hasMemory = true;
      if (m.photos.length > 0) slot.hasPhoto = true;
      if (m.category === 'milestone' || m.category === 'achievement') slot.hasMilestone = true;
    }
    for (const dp of dayPictures) {
      ensure(dp.date).hasPhoto = true;
    }
    for (const ml of moodLogs) {
      ensure(ml.date).mood = ml.mood;
    }

    return map;
  }, [entries, voiceEntries, memories, dayPictures, moodLogs]);

  const dayEntries = useMemo(() => entries.filter((e) => e.date === selectedDate), [entries, selectedDate]);
  const dayMemories = useMemo(() => memories.filter((m) => m.date === selectedDate), [memories, selectedDate]);
  const dayVoices = useMemo(() => voiceEntries.filter((v) => v.date === selectedDate), [voiceEntries, selectedDate]);
  const dayPicture = useMemo(() => dayPictures.find((p) => p.date === selectedDate), [dayPictures, selectedDate]);
  const dayMood = indicatorsByDate[selectedDate]?.mood;

  // Monthly Scrapbook Recap summary (from actual user data)
  const monthlyRecap = useMemo(() => {
    const mEntries = entries.filter((e) => e.date.startsWith(monthKey));
    const mMemories = memories.filter((m) => m.date.startsWith(monthKey));
    const mWins = wins.filter((w) => w.date.startsWith(monthKey));
    const mPhotos = [
      ...mEntries.flatMap((e) => e.photos.map((p) => p.dataUrl)),
      ...mMemories.flatMap((m) => m.photos),
      ...dayPictures.filter((p) => p.date.startsWith(monthKey)).map((p) => p.imageUrl),
    ];
    return { mEntries, mMemories, mWins, mPhotos };
  }, [entries, memories, wins, dayPictures, monthKey]);

  const handleDayPicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      showToast(err, 'error');
      return;
    }
    const imageUrl = await processImageFile(file);
    await saveDayPicture({
      id: selectedDate,
      date: selectedDate,
      imageUrl,
      caption: picCaption.trim(),
      createdAt: new Date().toISOString(),
    });
    setPicCaption('');
    showToast(`Saved Day in One Picture for ${selectedDate} 📸`);
    e.target.value = '';
  };

  const shiftMonth = (dir: -1 | 1) => {
    const d = new Date(year, month + dir, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-hand text-3xl font-bold">My Life in Pixels</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Every dot celebrates a day you lived and noticed—no punishment for quiet days.
          </p>
        </div>

        {/* Pixel Legend */}
        <div className="flex flex-wrap gap-2 text-[11px] text-[var(--text-muted)]">
          <span>📝 Entry</span>
          <span>📸 Photo</span>
          <span>🎙️ Voice</span>
          <span>🎀 Memory</span>
          <span>🌟 Milestone</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Visual Pixel Calendar */}
        <div className="lg:col-span-8 diary-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-hand text-3xl font-bold">
              {new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="flex gap-1.5">
              <button onClick={() => shiftMonth(-1)} className="p-2 rounded-xl border border-[var(--border-color)]">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => shiftMonth(1)} className="p-2 rounded-xl border border-[var(--border-color)]">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-[var(--text-muted)] mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sa'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {cells.map((cell, i) => {
              if (!cell.dateStr) return <div key={i} className="h-16 sm:h-20" />;
              const info = indicatorsByDate[cell.dateStr];
              const isSel = selectedDate === cell.dateStr;
              const pic = dayPictures.find((p) => p.date === cell.dateStr);
              return (
                <button
                  key={cell.dateStr}
                  onClick={() => setSelectedDate(cell.dateStr!)}
                  className={`h-16 sm:h-20 p-1.5 rounded-2xl border flex flex-col items-center justify-between relative overflow-hidden transition ${
                    isSel
                      ? 'border-[var(--accent)] ring-2 ring-[var(--accent-soft)]'
                      : info
                      ? 'border-[var(--border-color)] bg-[var(--bg-card-alt)]/55'
                      : 'border-[var(--border-color)]/50'
                  }`}
                >
                  {pic && (
                    <img src={pic.imageUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none" />
                  )}
                  <span className="relative z-10 text-xs font-bold">{cell.day}</span>
                  <div className="relative z-10 flex flex-wrap justify-center gap-0.5 text-[10px]">
                    {info?.mood && <span>{MOOD_MAP[info.mood].emoji}</span>}
                    {info?.hasEntry && <span>📝</span>}
                    {info?.hasPhoto && <span>📸</span>}
                    {info?.hasVoice && <span>🎙️</span>}
                    {info?.hasMemory && <span>🎀</span>}
                    {info?.hasMilestone && <span>🌟</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Details + "A Day in One Picture" */}
        <div className="lg:col-span-4 diary-card p-5 space-y-4">
          <div>
            <div className="text-xs font-bold text-[var(--accent)]">Selected Day</div>
            <h3 className="font-hand text-3xl font-bold">{formatReadableDate(selectedDate)}</h3>
            {dayMood && (
              <div className="text-xs text-[var(--text-muted)] mt-0.5">
                Mood: {MOOD_MAP[dayMood].emoji} {MOOD_MAP[dayMood].label}
              </div>
            )}
          </div>

          {/* A Day in One Picture */}
          <div className="p-3.5 rounded-2xl bg-[var(--bg-card-alt)]/55 border border-[var(--border-color)] space-y-2">
            <div className="text-xs font-bold text-[var(--accent)] flex items-center justify-between">
              <span>📷 A Day in One Picture</span>
              {dayPicture && (
                <button onClick={() => deleteDayPicture(dayPicture.id)} className="text-rose-500">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {dayPicture ? (
              <div>
                <img src={dayPicture.imageUrl} alt="Day snapshot" className="w-full h-36 object-cover rounded-xl" />
                {dayPicture.caption && <p className="font-hand text-lg text-center mt-1">{dayPicture.caption}</p>}
              </div>
            ) : (
              <div className="space-y-2">
                <input
                  type="text"
                  value={picCaption}
                  onChange={(e) => setPicCaption(e.target.value)}
                  placeholder="Optional caption..."
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={() => picInputRef.current?.click()}
                  className="w-full py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5 text-[var(--accent)]" /> Choose Today&apos;s Picture
                </button>
                <input ref={picInputRef} type="file" accept="image/*" onChange={handleDayPicUpload} className="hidden" />
              </div>
            )}
          </div>

          {/* Entries & Memories on Selected Date */}
          <div className="space-y-2">
            {dayEntries.map((e) => (
              <button
                key={e.id}
                onClick={() => openEntryById(e.id)}
                className="w-full text-left p-2.5 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)] text-xs font-bold hover:border-[var(--accent)]"
              >
                📝 {e.title || 'Diary Page'}
              </button>
            ))}
            {dayMemories.map((m) => (
              <div key={m.id} className="p-2.5 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)] text-xs">
                🎀 <strong>{m.title}</strong>
              </div>
            ))}
            {dayVoices.map((v) => (
              <div key={v.id} className="p-2.5 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)] text-xs">
                🎙️ {v.title}
              </div>
            ))}
          </div>

          <button
            onClick={() => startNewEntryForDate(selectedDate)}
            className="w-full py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <PenLine className="w-3.5 h-3.5" /> Write Entry for {selectedDate}
          </button>
        </div>
      </div>

      {/* Monthly Scrapbook Recap */}
      <div className="diary-card p-6 space-y-4">
        <h3 className="font-hand text-3xl font-bold flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[var(--accent)]" />
          <span>
            {new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} Scrapbook Recap
          </span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3 rounded-2xl bg-[var(--bg-card-alt)]/50">
            <div className="font-hand text-3xl font-bold text-[var(--accent)]">{monthlyRecap.mEntries.length}</div>
            <div className="text-xs text-[var(--text-muted)]">Diary Entries</div>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--bg-card-alt)]/50">
            <div className="font-hand text-3xl font-bold text-[var(--accent)]">{monthlyRecap.mMemories.length}</div>
            <div className="text-xs text-[var(--text-muted)]">Memories Saved</div>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--bg-card-alt)]/50">
            <div className="font-hand text-3xl font-bold text-[var(--accent)]">{monthlyRecap.mWins.length}</div>
            <div className="text-xs text-[var(--text-muted)]">Little Wins</div>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--bg-card-alt)]/50">
            <div className="font-hand text-3xl font-bold text-[var(--accent)]">{monthlyRecap.mPhotos.length}</div>
            <div className="text-xs text-[var(--text-muted)]">Photos</div>
          </div>
        </div>
        {monthlyRecap.mPhotos.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {monthlyRecap.mPhotos.slice(0, 8).map((src, i) => (
              <img key={i} src={src} alt="Month photo" className="w-20 h-20 rounded-xl object-cover shrink-0 border" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
