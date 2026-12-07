import React, { useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Download,
  Edit3,
  EyeOff,
  FolderPlus,
  ImagePlus,
  LayoutGrid,
  List,
  MapPin,
  Music,
  Pin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { MEMORY_CATEGORIES, MOOD_MAP, MOODS } from '../../data/constants';
import { useDiary } from '../../context/DiaryContext';
import type { MemoryCategory, MemoryItem, MoodId } from '../../types/diary';
import { formatReadableDate, generateId, getTodayDateStr } from '../../utils/dateUtils';
import { downloadDataUrl, processImageFile } from '../../utils/imageUtils';
import { validateImageFile } from '../../utils/mediaValidation';
import { StickerGraphic, WashiTapeStrip } from '../../components/common/Decorations';
import { VoiceClipPlayer, VoiceRecorder } from '../../components/common/VoiceRecorder';

type ViewMode = 'polaroid' | 'scrapbook' | 'vintage' | 'albums' | 'chronological';

export const LittleThingsMuseumPage: React.FC = () => {
  const {
    memories,
    memoryAlbums,
    saveMemory,
    deleteMemory,
    saveMemoryAlbum,
    deleteMemoryAlbum,
    requestConfirm,
    showToast,
    preferences,
  } = useDiary();

  const [viewMode, setViewMode] = useState<ViewMode>('polaroid');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [detailItem, setDetailItem] = useState<MemoryItem | null>(null);

  // Memory form fields
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getTodayDateStr());
  const [category, setCategory] = useState<MemoryCategory>('moment');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [songTitle, setSongTitle] = useState('');
  const [mood, setMood] = useState<MoodId | ''>('');
  const [albumId, setAlbumId] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [coverImage, setCoverImage] = useState<string | undefined>(undefined);
  const [voiceUrl, setVoiceUrl] = useState<string | undefined>(undefined);

  // Album creation state
  const [showAlbumForm, setShowAlbumForm] = useState(false);
  const [albumName, setAlbumName] = useState('');
  const [albumDesc, setAlbumDesc] = useState('');
  const [albumCover, setAlbumCover] = useState<string | undefined>(undefined);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>('all');

  // Filter & search
  const [filterCat, setFilterCat] = useState<MemoryCategory | 'all'>('all');
  const [search, setSearch] = useState('');

  const fileRef = useRef<HTMLInputElement>(null);
  const albumCoverRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDate(getTodayDateStr());
    setCategory('moment');
    setDescription('');
    setLocation('');
    setSongTitle('');
    setMood('');
    setAlbumId('');
    setTagsText('');
    setPhotos([]);
    setCoverImage(undefined);
    setVoiceUrl(undefined);
    setShowForm(false);
  };

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const f of files) {
      const err = validateImageFile(f);
      if (err) {
        showToast(err, 'error');
        continue;
      }
      const url = await processImageFile(f);
      setPhotos((prev) => [...prev, url]);
    }
    e.target.value = '';
  };

  const handleSaveMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Give this memory a title 🌸', 'info');
      return;
    }
    const existing = editingId ? memories.find((m) => m.id === editingId) : undefined;
    const item: MemoryItem = {
      id: existing?.id || generateId('mem'),
      title: title.trim(),
      date,
      description: description.trim(),
      photos,
      coverImage: coverImage || photos[0],
      voiceUrl,
      albumId: albumId || undefined,
      mood: mood || undefined,
      tags: tagsText
        .split(',')
        .map((t) => t.trim().replace(/^#/, '').toLowerCase())
        .filter(Boolean),
      category,
      isPinned: existing?.isPinned || false,
      location: location.trim() || undefined,
      songTitle: songTitle.trim() || undefined,
      excludeFromRandom: existing?.excludeFromRandom || false,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    await saveMemory(item);
    resetForm();
    showToast(editingId ? 'Memory updated ✨' : 'Exhibit added to Little Things Museum 🎀');
  };

  const startEditMemory = (m: MemoryItem) => {
    setEditingId(m.id);
    setTitle(m.title);
    setDate(m.date);
    setCategory(m.category);
    setDescription(m.description);
    setLocation(m.location || '');
    setSongTitle(m.songTitle || '');
    setMood(m.mood || '');
    setAlbumId(m.albumId || '');
    setTagsText(m.tags.join(', '));
    setPhotos(m.photos);
    setCoverImage(m.coverImage);
    setVoiceUrl(m.voiceUrl);
    setShowForm(true);
    setDetailItem(null);
  };

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!albumName.trim()) return;
    await saveMemoryAlbum({
      id: generateId('alb'),
      name: albumName.trim(),
      description: albumDesc.trim(),
      coverImage: albumCover,
      color: '#FCEBF0',
      createdAt: new Date().toISOString(),
    });
    setAlbumName('');
    setAlbumDesc('');
    setAlbumCover(undefined);
    setShowAlbumForm(false);
    showToast('Memory album created 📸');
  };

  const museumMemories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return memories
      .filter((m) => !m.unlockDate)
      .filter((m) => (filterCat === 'all' ? true : m.category === filterCat))
      .filter((m) => (selectedAlbumId === 'all' ? true : m.albumId === selectedAlbumId))
      .filter(
        (m) =>
          !q ||
          m.title.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q) ||
          m.tags.some((t) => t.includes(q))
      )
      .sort((a, b) =>
        viewMode === 'chronological'
          ? b.date.localeCompare(a.date)
          : Number(b.isPinned) - Number(a.isPinned) || b.date.localeCompare(a.date)
      );
  }, [memories, filterCat, selectedAlbumId, search, viewMode]);

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-hand text-3xl font-bold flex items-center gap-2">
            <span>Little Things Museum</span>
            <StickerGraphic stickerId="stamp" size={30} />
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Photos, screenshots, favourite outfits, college days, tickets, voice moments &amp; little keepsakes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowAlbumForm((s) => !s)}
            className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-xs font-bold flex items-center gap-1.5"
          >
            <FolderPlus className="w-4 h-4 text-[var(--accent)]" /> New Album
          </button>
          <button
            onClick={() => {
              if (showForm) resetForm();
              else setShowForm(true);
            }}
            className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" /> {showForm ? 'Close' : 'Add Memory'}
          </button>
        </div>
      </div>

      {/* Create Album Drawer */}
      {showAlbumForm && (
        <form onSubmit={handleCreateAlbum} className="diary-card p-5 space-y-3">
          <h3 className="font-hand text-2xl font-bold">Create a Themed Memory Album</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <input
              type="text"
              value={albumName}
              onChange={(e) => setAlbumName(e.target.value)}
              placeholder="Album name (e.g., College Era, Cute Outfits)"
              required
              className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
            />
            <input
              type="text"
              value={albumDesc}
              onChange={(e) => setAlbumDesc(e.target.value)}
              placeholder="Short description..."
              className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => albumCoverRef.current?.click()}
                className="px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs font-bold"
              >
                {albumCover ? 'Cover Set' : 'Cover Photo'}
              </button>
              <input
                ref={albumCoverRef}
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f && !validateImageFile(f)) setAlbumCover(await processImageFile(f));
                }}
                className="hidden"
              />
              <button type="submit" className="flex-1 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold">
                Create
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Add / Edit Memory Form */}
      {showForm && (
        <form onSubmit={handleSaveMemory} className="diary-card p-6 space-y-4">
          <h3 className="font-hand text-3xl font-bold">{editingId ? 'Edit Memory' : 'Add to Museum'}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Memory title *"
              required
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm font-bold outline-none"
            />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MemoryCategory)}
              className="px-3 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs font-bold"
            >
              {MEMORY_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>
              ))}
            </select>
            <select
              value={mood}
              onChange={(e) => setMood(e.target.value as MoodId | '')}
              className="px-3 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs font-bold"
            >
              <option value="">Optional Mood</option>
              {MOODS.map((m) => (
                <option key={m.id} value={m.id}>{m.emoji} {m.label}</option>
              ))}
            </select>
            <select
              value={albumId}
              onChange={(e) => setAlbumId(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs font-bold"
            >
              <option value="">No Album</option>
              {memoryAlbums.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (optional)"
              className="px-3 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs outline-none"
            />
          </div>

          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Caption, backstory, or why this little thing matters..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={songTitle}
              onChange={(e) => setSongTitle(e.target.value)}
              placeholder="Associated song (optional)"
              className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs outline-none"
            />
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="Tags (comma separated, e.g., ootd, coffee, friends)"
              className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] text-xs font-bold flex items-center gap-1.5"
            >
              <ImagePlus className="w-4 h-4 text-[var(--accent)]" /> Upload Photos / Screenshots
            </button>
            <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleUploadPhotos} className="hidden" />

            <VoiceRecorder
              compact
              onRecorded={(url) => {
                setVoiceUrl(url);
                showToast('Voice clip attached to memory 🎙️');
              }}
            />
          </div>

          {photos.length > 0 && (
            <div className="flex flex-wrap gap-2.5">
              {photos.map((url, idx) => (
                <div key={idx} className="relative group">
                  <img
                    src={url}
                    alt="Memory"
                    onClick={() => setCoverImage(url)}
                    className={`w-20 h-20 object-cover rounded-xl border-2 cursor-pointer ${
                      (coverImage || photos[0]) === url ? 'border-[var(--accent)]' : 'border-transparent'
                    }`}
                    title="Click to set as cover image"
                  />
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

          {voiceUrl && <VoiceClipPlayer audioUrl={voiceUrl} durationSec={0} onRemove={() => setVoiceUrl(undefined)} />}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetForm} className="px-4 py-2 rounded-xl border border-[var(--border-color)] text-xs font-bold">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold">
              {editingId ? 'Save Changes' : 'Save Memory'}
            </button>
          </div>
        </form>
      )}

      {/* View Modes + Search + Album Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'polaroid', label: 'Polaroid', icon: LayoutGrid },
              { id: 'scrapbook', label: 'Scrapbook', icon: LayoutGrid },
              { id: 'vintage', label: 'Vintage', icon: LayoutGrid },
              { id: 'albums', label: 'Albums', icon: FolderPlus },
              { id: 'chronological', label: 'Chronological', icon: List },
            ] as { id: ViewMode; label: string; icon: React.ComponentType<{ className?: string }> }[]
          ).map((v) => {
            const Icon = v.icon;
            return (
              <button
                key={v.id}
                onClick={() => setViewMode(v.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition ${
                  viewMode === v.id
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-[var(--bg-card)] border border-[var(--border-color)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{v.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value as MemoryCategory | 'all')}
            className="px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-xs font-bold"
          >
            <option value="all">All Categories</option>
            {MEMORY_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search museum..."
              className="pl-8 pr-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-xs outline-none"
            />
          </div>
        </div>
      </div>

      {/* ALBUMS VIEW */}
      {viewMode === 'albums' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            onClick={() => {
              setSelectedAlbumId('all');
              setViewMode('polaroid');
            }}
            className="diary-card p-5 text-left border-dashed hover:border-[var(--accent)]"
          >
            <div className="font-hand text-3xl font-bold">All Exhibits ({memories.filter((m) => !m.unlockDate).length})</div>
            <p className="text-xs text-[var(--text-muted)] mt-1">View every preserved moment</p>
          </button>

          {memoryAlbums.map((alb) => {
            const count = memories.filter((m) => m.albumId === alb.id).length;
            return (
              <div key={alb.id} className="diary-card p-4 relative group">
                {alb.coverImage && (
                  <img src={alb.coverImage} alt={alb.name} className="w-full h-32 object-cover rounded-xl mb-3" />
                )}
                <button
                  onClick={() => {
                    setSelectedAlbumId(alb.id);
                    setViewMode('polaroid');
                  }}
                  className="text-left w-full"
                >
                  <div className="font-hand text-2xl font-bold">{alb.name}</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {count} {count === 1 ? 'memory' : 'memories'} {alb.description ? `• ${alb.description}` : ''}
                  </div>
                </button>
                <button
                  onClick={() => deleteMemoryAlbum(alb.id)}
                  className="absolute top-3 right-3 p-1.5 rounded-full bg-white/80 text-rose-500 opacity-0 group-hover:opacity-100 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* POLAROID / SCRAPBOOK / VINTAGE / CHRONOLOGICAL VIEWS */}
      {viewMode !== 'albums' && (
        <>
          {selectedAlbumId !== 'all' && (
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-[var(--accent)]">
                Album: {memoryAlbums.find((a) => a.id === selectedAlbumId)?.name}
              </span>
              <button onClick={() => setSelectedAlbumId('all')} className="underline text-[var(--text-muted)]">
                Show All
              </button>
            </div>
          )}

          {museumMemories.length === 0 ? (
            <div className="diary-card p-10 text-center border-dashed">
              <StickerGraphic stickerId="strawberry" size={44} className="mx-auto mb-2" />
              <p className="text-sm text-[var(--text-muted)]">
                No memories match here yet. Click <strong>Add Memory</strong> to curate your personal museum 🌸
              </p>
            </div>
          ) : viewMode === 'chronological' ? (
            <div className="space-y-3">
              {museumMemories.map((m) => (
                <div
                  key={m.id}
                  onClick={() => setDetailItem(m)}
                  className="diary-card p-4 flex items-center justify-between gap-4 cursor-pointer hover:border-[var(--accent)]"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {(m.coverImage || m.photos[0]) ? (
                      <img src={m.coverImage || m.photos[0]} alt={m.title} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center text-2xl shrink-0">
                        {MEMORY_CATEGORIES.find((c) => c.id === m.category)?.emoji || '🌸'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--accent)]">
                        {formatReadableDate(m.date)} • {MEMORY_CATEGORIES.find((c) => c.id === m.category)?.label}
                      </div>
                      <h3 className="font-hand text-2xl font-bold truncate">{m.title}</h3>
                      {m.description && <p className="text-xs text-[var(--text-muted)] truncate">{m.description}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {museumMemories.map((m, idx) => {
                const img = m.coverImage || m.photos[0];
                const cat = MEMORY_CATEGORIES.find((c) => c.id === m.category);
                const vintageCls =
                  viewMode === 'vintage'
                    ? 'bg-[#FAF2E4] text-[#4A3828] border-[#DEC9AC] sepia-[.15]'
                    : viewMode === 'scrapbook'
                    ? 'bg-[var(--bg-card-alt)]/70'
                    : '';
                return (
                  <div
                    key={m.id}
                    onClick={() => setDetailItem(m)}
                    style={
                      viewMode === 'polaroid' || viewMode === 'scrapbook'
                        ? { transform: `rotate(${idx % 2 === 0 ? '-0.8deg' : '0.8deg'})` }
                        : undefined
                    }
                    className={`diary-card diary-card-hover p-4 cursor-pointer relative ${vintageCls}`}
                  >
                    {preferences.showStickers && viewMode === 'scrapbook' && (
                      <WashiTapeStrip pattern={idx % 2 === 0 ? 'pink-gingham' : 'kraft-tape'} rotation={-3} className="w-20 h-4 mx-auto -mt-6 mb-2" />
                    )}

                    {img ? (
                      <img src={img} alt={m.title} className="w-full h-48 object-cover rounded-xl mb-3" />
                    ) : (
                      <div className="h-32 rounded-xl bg-[var(--bg-card-alt)] flex items-center justify-center text-3xl mb-3">
                        {cat?.emoji || '🌸'}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span>{formatReadableDate(m.date)}</span>
                      <div className="flex items-center gap-1.5">
                        {m.mood && <span>{MOOD_MAP[m.mood]?.emoji}</span>}
                        {m.isPinned && <Pin className="w-3 h-3 text-[var(--accent)]" />}
                      </div>
                    </div>
                    <h3 className="font-hand text-2xl font-bold mt-1 line-clamp-1">{m.title}</h3>
                    {m.description && (
                      <p className="text-xs text-[var(--text-muted)] line-clamp-2 mt-0.5">{m.description}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Memory Detail Modal */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4">
          <div className="diary-card max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[var(--accent)] flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{formatReadableDate(detailItem.date)}</span>
                  <span>• {MEMORY_CATEGORIES.find((c) => c.id === detailItem.category)?.label}</span>
                </div>
                <h2 className="font-hand text-4xl font-bold mt-1">{detailItem.title}</h2>
              </div>

              <div className="flex gap-1.5">
                <button
                  onClick={() => startEditMemory(detailItem)}
                  className="p-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)]"
                  title="Edit memory"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() =>
                    saveMemory({ ...detailItem, excludeFromRandom: !detailItem.excludeFromRandom }).then(() =>
                      setDetailItem({ ...detailItem, excludeFromRandom: !detailItem.excludeFromRandom })
                    )
                  }
                  className={`p-2 rounded-xl border ${
                    detailItem.excludeFromRandom ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-[var(--border-color)]'
                  }`}
                  title={detailItem.excludeFromRandom ? 'Excluded from Take Me Back' : 'Exclude from Take Me Back'}
                >
                  <EyeOff className="w-4 h-4" />
                </button>
                <button
                  onClick={() =>
                    requestConfirm({
                      title: 'Delete this memory?',
                      message: `Remove "${detailItem.title}" permanently?`,
                      onConfirm: async () => {
                        await deleteMemory(detailItem.id);
                        setDetailItem(null);
                      },
                    })
                  }
                  className="p-2 rounded-xl border border-[var(--border-color)] text-rose-500"
                  title="Delete memory"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button onClick={() => setDetailItem(null)} className="p-2 rounded-xl hover:bg-black/5">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {detailItem.description && (
              <p className="text-sm whitespace-pre-line leading-relaxed">{detailItem.description}</p>
            )}

            <div className="flex flex-wrap gap-2 text-xs text-[var(--text-muted)]">
              {detailItem.location && (
                <span className="px-3 py-1 rounded-full bg-[var(--bg-card-alt)] inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" /> {detailItem.location}
                </span>
              )}
              {detailItem.songTitle && (
                <span className="px-3 py-1 rounded-full bg-[var(--bg-card-alt)] inline-flex items-center gap-1">
                  <Music className="w-3.5 h-3.5 text-[var(--accent)]" /> {detailItem.songTitle}
                </span>
              )}
            </div>

            {detailItem.voiceUrl && <VoiceClipPlayer audioUrl={detailItem.voiceUrl} durationSec={0} />}

            {detailItem.photos.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {detailItem.photos.map((p, i) => (
                  <div key={i} className="relative group">
                    <img src={p} alt={detailItem.title} className="w-full h-52 object-cover rounded-xl" />
                    <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                      <button
                        onClick={async () => {
                          await saveMemory({ ...detailItem, coverImage: p });
                          setDetailItem({ ...detailItem, coverImage: p });
                          showToast('Cover image updated 📸');
                        }}
                        className="px-2 py-1 rounded-lg bg-white/90 text-[10px] font-bold text-slate-800 shadow"
                      >
                        Set Cover
                      </button>
                      <button
                        onClick={() => downloadDataUrl(p, `${detailItem.title}-${i + 1}.jpg`)}
                        className="p-1.5 rounded-lg bg-white/90 text-slate-800 shadow"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
