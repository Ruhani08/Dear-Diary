import React, { useMemo, useRef, useState } from 'react';
import {
  CalendarHeart,
  Download,
  ImagePlus,
  MapPin,
  Music,
  Pin,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { MEMORY_CATEGORIES } from '../data/constants';
import { useDiary } from '../context/DiaryContext';
import type { MemoryCategory, MemoryItem } from '../types/diary';
import { formatReadableDate, generateId, getTodayDateStr } from '../utils/dateUtils';
import { downloadDataUrl, processImageFile } from '../utils/imageUtils';
import { StickerGraphic, WashiTapeStrip } from '../components/common/Decorations';

export const MemoryLanePage: React.FC = () => {
  const {
    memories,
    entries,
    saveMemory,
    deleteMemory,
    openEntryById,
    requestConfirm,
    showToast,
    preferences,
  } = useDiary();

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getTodayDateStr());
  const [category, setCategory] = useState<MemoryCategory>('moment');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [songTitle, setSongTitle] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  const [filterCat, setFilterCat] = useState<MemoryCategory | 'all'>('all');
  const [search, setSearch] = useState('');

  const fileRef = useRef<HTMLInputElement>(null);

  const todayMonthDay = getTodayDateStr().slice(5); // MM-DD
  const currentYear = getTodayDateStr().slice(0, 4);

  const onThisDayItems = useMemo(() => {
    const pastMemories = memories.filter(
      (m) => m.date.slice(5) === todayMonthDay && m.date.slice(0, 4) !== currentYear
    );
    const pastEntries = entries.filter(
      (e) => e.date.slice(5) === todayMonthDay && e.date.slice(0, 4) !== currentYear
    );
    return { pastMemories, pastEntries };
  }, [memories, entries, todayMonthDay, currentYear]);

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    try {
      const processed = await Promise.all(files.map((f) => processImageFile(f)));
      setPhotos((prev) => [...prev, ...processed]);
    } catch {
      showToast('Could not read one of the selected photos.', 'error');
    }
    e.target.value = '';
  };

  const handleSaveMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Please give this memory a title 🌸', 'info');
      return;
    }

    const item: MemoryItem = {
      id: generateId('mem'),
      title: title.trim(),
      date,
      description: description.trim(),
      photos,
      tags: tagsText
        .split(',')
        .map((t) => t.trim().replace(/^#/, '').toLowerCase())
        .filter(Boolean),
      category,
      isPinned: false,
      location: location.trim() || undefined,
      songTitle: songTitle.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    await saveMemory(item);
    setTitle('');
    setDescription('');
    setLocation('');
    setSongTitle('');
    setTagsText('');
    setPhotos([]);
    setShowAddForm(false);
    showToast('Memory preserved in your archive 🎀');
  };

  const filteredMemories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return memories
      .filter((m) => (filterCat === 'all' ? true : m.category === filterCat))
      .filter(
        (m) =>
          !q ||
          m.title.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q) ||
          m.tags.some((t) => t.includes(q))
      )
      .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || b.date.localeCompare(a.date));
  }, [memories, filterCat, search]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-hand text-4xl font-bold flex items-center gap-2">
            <span>Memory Lane — My Life Archive</span>
            <StickerGraphic stickerId="stamp" size={34} />
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Keep your favourite photos, milestones, conversations, favourite songs, and special days safe forever.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm((s) => !s)}
          className="px-5 py-2.5 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold flex items-center gap-2 shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>{showAddForm ? 'Close Form' : 'Archive a Memory'}</span>
        </button>
      </div>

      {/* On This Day Feature */}
      <div className="diary-card p-5 bg-[var(--bg-card-alt)]/60 border-dashed">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-2">
          <CalendarHeart className="w-4 h-4" /> On This Day ({new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })})
        </div>

        {onThisDayItems.pastMemories.length === 0 && onThisDayItems.pastEntries.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            No archived memories or diary entries from this exact date in previous years yet. Add past milestones or keep writing—future you will love revisiting this spot! ✨
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
            {onThisDayItems.pastMemories.map((m) => (
              <div key={m.id} className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                <div className="text-xs font-bold text-[var(--accent)]">{formatReadableDate(m.date)}</div>
                <div className="font-hand text-2xl font-bold">{m.title}</div>
                <p className="text-xs text-[var(--text-muted)] mt-1">{m.description}</p>
              </div>
            ))}
            {onThisDayItems.pastEntries.map((e) => (
              <button
                key={e.id}
                onClick={() => openEntryById(e.id)}
                className="text-left p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--accent)] transition"
              >
                <div className="text-xs font-bold text-[var(--accent)]">{formatReadableDate(e.date)} • Diary Entry</div>
                <div className="font-hand text-2xl font-bold">{e.title || 'Untitled Page'}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Add Memory Form */}
      {showAddForm && (
        <form onSubmit={handleSaveMemory} className="diary-card p-6 space-y-4">
          <h2 className="font-hand text-3xl font-bold">Preserve a Special Memory</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Memory Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Sunset picnic by the lake, First concert..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MemoryCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              >
                {MEMORY_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Place / Location (optional)</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Paris, coffee shop, my room..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Song Soundtrack (optional)</label>
              <input
                type="text"
                value={songTitle}
                onChange={(e) => setSongTitle(e.target.value)}
                placeholder="Song that matches this memory..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Story & Details</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write down the conversation, sights, laughs, or feelings you want to keep..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Tags (comma separated)</label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="summer, friends, milestone"
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 md:pt-5">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="px-4 py-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)] text-xs font-bold flex items-center gap-1.5 transition"
              >
                <ImagePlus className="w-4 h-4 text-[var(--accent)]" /> Add Multiple Photos
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleUploadPhotos}
                className="hidden"
              />
              <span className="text-xs text-[var(--text-muted)]">{photos.length} selected</span>
            </div>
          </div>

          {photos.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {photos.map((src, idx) => (
                <div key={idx} className="relative">
                  <img src={src} alt="Memory upload" className="w-20 h-20 object-cover rounded-xl border" />
                  <button
                    type="button"
                    onClick={() => setPhotos((p) => p.filter((_, i) => i !== idx))}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-xl border border-[var(--border-color)] text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold"
            >
              Save Memory
            </button>
          </div>
        </form>
      )}

      {/* Search & Category Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilterCat('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
              filterCat === 'all'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-[var(--accent-soft)]'
            }`}
          >
            All ({memories.length})
          </button>
          {MEMORY_CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setFilterCat(c.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                filterCat === c.id
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-[var(--accent-soft)]'
              }`}
            >
              {c.emoji} {c.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[230px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search memories..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-xs outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      {/* Scrapbook Timeline */}
      {filteredMemories.length === 0 ? (
        <div className="diary-card p-10 text-center border-dashed">
          <StickerGraphic stickerId="sparkle" size={44} className="mx-auto mb-2" />
          <h3 className="font-hand text-2xl font-bold">Your Memory Lane is ready</h3>
          <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto mt-1">
            Archive favourite photos, songs that defined a season, milestones, or funny conversations worth remembering forever.
          </p>
        </div>
      ) : (
        <div className="relative pl-6 sm:pl-10 space-y-6 before:content-[''] before:absolute before:left-2.5 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-[var(--border-color)]">
          {filteredMemories.map((mem, idx) => {
            const catDef = MEMORY_CATEGORIES.find((c) => c.id === mem.category);
            return (
              <div key={mem.id} className="relative">
                {/* Timeline dot */}
                <div className="absolute -left-[22px] sm:-left-[30px] top-6 w-4 h-4 rounded-full bg-[var(--accent)] border-2 border-[var(--bg-page)] shadow-xs" />

                <div className="diary-card p-5 sm:p-6 relative">
                  {preferences.showStickers && (
                    <WashiTapeStrip
                      pattern={idx % 2 === 0 ? 'pink-gingham' : 'lavender-stars'}
                      rotation={idx % 2 === 0 ? -4 : 4}
                      className="absolute -top-2.5 right-8 w-24 h-5"
                    />
                  )}

                  <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] mb-1">
                        <span className="font-bold text-[var(--accent)]">{formatReadableDate(mem.date)}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[var(--bg-card-alt)] font-semibold">
                          {catDef?.emoji} {catDef?.label}
                        </span>
                        {mem.isPinned && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> Pinned
                          </span>
                        )}
                      </div>
                      <h3 className="font-hand text-3xl font-bold text-[var(--text-main)]">{mem.title}</h3>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => saveMemory({ ...mem, isPinned: !mem.isPinned })}
                        className={`p-2 rounded-xl border transition ${
                          mem.isPinned
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                            : 'border-[var(--border-color)] text-[var(--text-muted)] hover:bg-[var(--bg-card-alt)]'
                        }`}
                        title={mem.isPinned ? 'Unpin memory' : 'Pin memory'}
                      >
                        <Pin className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          requestConfirm({
                            title: 'Delete this memory?',
                            message: 'This memory and its photos will be permanently deleted.',
                            onConfirm: () => deleteMemory(mem.id),
                          })
                        }
                        className="p-2 rounded-xl border border-[var(--border-color)] text-[var(--text-muted)] hover:text-rose-500 hover:bg-rose-50 transition"
                        title="Delete memory"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {mem.description && (
                    <p className="text-sm text-[var(--text-main)] leading-relaxed whitespace-pre-line mb-4">
                      {mem.description}
                    </p>
                  )}

                  {(mem.location || mem.songTitle) && (
                    <div className="flex flex-wrap gap-3 text-xs text-[var(--text-muted)] mb-4">
                      {mem.location && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--bg-page)]/70 border border-[var(--border-color)]">
                          <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" /> {mem.location}
                        </span>
                      )}
                      {mem.songTitle && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--bg-page)]/70 border border-[var(--border-color)]">
                          <Music className="w-3.5 h-3.5 text-[var(--accent)]" /> {mem.songTitle}
                        </span>
                      )}
                    </div>
                  )}

                  {mem.photos.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mb-3">
                      {mem.photos.map((photoUrl, pIdx) => (
                        <div
                          key={pIdx}
                          style={{ transform: `rotate(${pIdx % 2 === 0 ? '-1deg' : '1deg'})` }}
                          className="bg-white dark:bg-[var(--bg-card-alt)] p-2 rounded-xl border border-[var(--border-color)] shadow-sm relative group"
                        >
                          <img src={photoUrl} alt={mem.title} className="w-full h-44 object-cover rounded-lg" />
                          <button
                            onClick={() => downloadDataUrl(photoUrl, `memory-${mem.date}-${pIdx + 1}.jpg`)}
                            className="absolute bottom-4 right-4 p-1.5 rounded-full bg-white/90 text-slate-700 shadow opacity-0 group-hover:opacity-100 transition"
                            title="Download photo"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {mem.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {mem.tags.map((t) => (
                        <span key={t} className="text-[11px] font-bold text-[var(--accent)] bg-[var(--accent-soft)]/70 px-2.5 py-0.5 rounded-full">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
