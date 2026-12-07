import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  FileDown,
  Heart,
  ImagePlus,
  LayoutTemplate,
  Palette,
  Pin,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  MOOD_MAP,
  MOODS,
  PAGE_COLORS,
  PROMPT_LABELS,
  STICKERS,
  TEMPLATE_MAP,
  TEMPLATES,
  WASHI_PATTERNS,
} from '../data/constants';
import { useDiary } from '../context/DiaryContext';
import type {
  JournalEntry,
  JournalPrompts,
  MoodId,
  TemplateId,
  WashiPatternId,
} from '../types/diary';
import { formatShortDate, generateId, getDayOfWeek, getTodayDateStr } from '../utils/dateUtils';
import { exportEntryToPdf } from '../utils/exportUtils';
import { processImageFile, stripHtml } from '../utils/imageUtils';
import { RichTextEditor } from '../components/common/RichTextEditor';
import { StickerGraphic, WashiTapeStrip } from '../components/common/Decorations';
import { VoiceClipPlayer, VoiceRecorder } from '../components/common/VoiceRecorder';
import { GentleCompanionDrawer } from '../components/common/GentleCompanionDrawer';

function createEmptyEntry(dateStr: string, defaultTemplate: TemplateId): JournalEntry {
  const tpl = TEMPLATE_MAP[defaultTemplate] || TEMPLATE_MAP['pink-scrapbook'];
  const nowIso = new Date().toISOString();
  return {
    id: generateId('entry'),
    title: '',
    date: dateStr,
    dayOfWeek: getDayOfWeek(dateStr),
    mood: 'peaceful',
    weather: '',
    location: '',
    tags: [],
    category: tpl.defaultCategory,
    template: tpl.id,
    pageColor: tpl.defaultPageColor,
    prompts: {
      feeling: '',
      happened: '',
      madeMeSmile: '',
      challengedMe: '',
      gratefulFor: '',
      learned: '',
      proudOf: '',
      wantToRemember: '',
      futureSelfNote: '',
    },
    contentHtml: '',
    handwrittenNote: '',
    photos: [],
    voiceClips: [],
    stickers: [],
    washiTapes: [],
    isFavorite: false,
    isPinned: false,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export const DailyJournalPage: React.FC = () => {
  const {
    entries,
    selectedEntryId,
    setSelectedEntryId,
    draftDateOverride,
    setDraftDateOverride,
    preferences,
    saveEntry,
    deleteEntry,
    requestConfirm,
    showToast,
  } = useDiary();

  const [draft, setDraft] = useState<JournalEntry>(() =>
    createEmptyEntry(draftDateOverride || getTodayDateStr(), preferences.defaultTemplate)
  );
  const [hasUnsavedEdits, setHasUnsavedEdits] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [lastSavedTime, setLastSavedTime] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Progressive disclosure toggles (simple by default, optional tools on demand!)
  const [showPrompts, setShowPrompts] = useState(false);
  const [showCompanion, setShowCompanion] = useState(false);
  const [showStyleToolbar, setShowStyleToolbar] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [tagInput, setTagInput] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const autosaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (selectedEntryId) {
      const found = entries.find((e) => e.id === selectedEntryId);
      if (found) {
        setDraft(found);
        setHasUnsavedEdits(false);
        setSaveStatus('saved');
        setLastSavedTime(
          new Date(found.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        );
      }
    } else if (draftDateOverride) {
      setDraft(createEmptyEntry(draftDateOverride, preferences.defaultTemplate));
      setHasUnsavedEdits(false);
      setSaveStatus('idle');
    }
  }, [selectedEntryId, draftDateOverride]);

  // Debounced autosave
  useEffect(() => {
    if (!hasUnsavedEdits) return;
    setSaveStatus('saving');
    if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);

    autosaveTimerRef.current = window.setTimeout(async () => {
      const updated: JournalEntry = {
        ...draft,
        dayOfWeek: getDayOfWeek(draft.date),
        updatedAt: new Date().toISOString(),
      };
      await saveEntry(updated);
      setSelectedEntryId(updated.id);
      setDraftDateOverride(null);
      setHasUnsavedEdits(false);
      setSaveStatus('saved');
      setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 850);

    return () => {
      if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
    };
  }, [draft, hasUnsavedEdits]);

  const updateDraft = (patch: Partial<JournalEntry>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setHasUnsavedEdits(true);
  };

  const updatePrompt = (key: keyof JournalPrompts, val: string) => {
    setDraft((prev) => ({
      ...prev,
      prompts: { ...prev.prompts, [key]: val },
    }));
    setHasUnsavedEdits(true);
  };

  const handleManualSave = async () => {
    const hasContent =
      draft.title.trim() ||
      stripHtml(draft.contentHtml) ||
      draft.photos.length > 0 ||
      (draft.voiceClips?.length || 0) > 0 ||
      Object.values(draft.prompts).some((v) => v.trim());

    if (!hasContent) {
      showToast('Write a thought, add a photo, or record a voice clip first 🌸', 'info');
      return;
    }

    const updated: JournalEntry = {
      ...draft,
      title: draft.title.trim() || `Page for ${formatShortDate(draft.date)}`,
      dayOfWeek: getDayOfWeek(draft.date),
      updatedAt: new Date().toISOString(),
    };
    await saveEntry(updated);
    setDraft(updated);
    setSelectedEntryId(updated.id);
    setDraftDateOverride(null);
    setHasUnsavedEdits(false);
    setSaveStatus('saved');
    setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    showToast('Saved 💌');
  };

  const handleNewEntry = () => {
    setSelectedEntryId(null);
    setDraftDateOverride(null);
    setDraft(createEmptyEntry(getTodayDateStr(), preferences.defaultTemplate));
    setHasUnsavedEdits(false);
    setSaveStatus('idle');
  };

  const handleSelectTemplate = (tplId: TemplateId) => {
    const tpl = TEMPLATE_MAP[tplId];
    updateDraft({
      template: tplId,
      pageColor: tpl.defaultPageColor,
      category: tpl.defaultCategory,
    });
    setShowTemplateModal(false);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    try {
      const processed = await Promise.all(files.map((f) => processImageFile(f)));
      const newPhotos = processed.map((dataUrl, i) => ({
        id: generateId('photo'),
        dataUrl,
        caption: '',
        rotation: ((draft.photos.length + i) % 3 - 1) * 2,
      }));
      updateDraft({ photos: [...draft.photos, ...newPhotos] });
      showToast(`Added ${newPhotos.length} photo${newPhotos.length > 1 ? 's' : ''} 📸`);
    } catch {
      showToast('Could not upload image.', 'error');
    }
    e.target.value = '';
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = tagInput.trim().replace(/^#/, '').toLowerCase();
    if (!clean) return;
    if (!draft.tags.includes(clean)) {
      updateDraft({ tags: [...draft.tags, clean] });
    }
    setTagInput('');
  };

  const handleAddSticker = (stickerId: string) => {
    const count = draft.stickers.length;
    updateDraft({
      stickers: [
        ...draft.stickers,
        {
          id: generateId('st'),
          stickerId,
          x: 12 + ((count * 17) % 74),
          y: 12 + ((count * 13) % 28),
          rotation: ((count % 5) - 2) * 7,
          scale: 1,
        },
      ],
    });
  };

  const handleAddWashi = (pattern: WashiPatternId) => {
    const positions: ('top-left' | 'top-right' | 'top-center' | 'bottom-left' | 'bottom-right')[] = [
      'top-left',
      'top-right',
      'top-center',
    ];
    const pos = positions[draft.washiTapes.length % positions.length];
    updateDraft({
      washiTapes: [
        ...draft.washiTapes,
        {
          id: generateId('wt'),
          pattern,
          position: pos,
          rotation: pos === 'top-left' ? -5 : pos === 'top-right' ? 5 : 0,
        },
      ],
    });
  };

  const filteredEntries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q)) ||
        stripHtml(e.contentHtml).toLowerCase().includes(q)
    );
  }, [entries, searchTerm]);

  const activeTemplate = TEMPLATE_MAP[draft.template] || TEMPLATE_MAP['classic'];
  const paperClass =
    activeTemplate.paperStyle === 'lined' || activeTemplate.paperStyle === 'letter'
      ? 'paper-lined'
      : activeTemplate.paperStyle === 'dotted'
      ? 'paper-dotted'
      : activeTemplate.paperStyle === 'grid'
      ? 'paper-grid'
      : '';

  const entryExistsInDb = entries.some((e) => e.id === draft.id);

  return (
    <div className="space-y-5">
      {/* Compact Header Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={handleNewEntry}
            className="px-3.5 py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>New Entry</span>
          </button>

          <span className="text-xs text-[var(--text-muted)] px-2">
            {saveStatus === 'saving'
              ? 'Saving...'
              : saveStatus === 'saved'
              ? `Saved ${lastSavedTime}`
              : 'Ready to write'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowPrompts((s) => !s)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
              showPrompts
                ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                : 'bg-[var(--bg-card)] border-[var(--border-color)] hover:bg-[var(--accent-soft)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Guided Prompts</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCompanion((s) => !s)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
              showCompanion
                ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                : 'bg-[var(--bg-card)] border-[var(--border-color)] hover:bg-[var(--accent-soft)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Gentle AI</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTemplateModal(true)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-[var(--accent-soft)] text-xs font-bold flex items-center gap-1.5 transition"
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{activeTemplate.name}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowStyleToolbar((s) => !s)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
              showStyleToolbar
                ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                : 'bg-[var(--bg-card)] border-[var(--border-color)] hover:bg-[var(--accent-soft)]'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Style &amp; Decor</span>
          </button>

          <button
            type="button"
            onClick={handleManualSave}
            className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Entry Drawer */}
        <div className="xl:col-span-3">
          <div className="diary-card p-3.5 space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search pages..."
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-xs outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
              {filteredEntries.length === 0 ? (
                <p className="text-center py-6 text-xs text-[var(--text-muted)]">
                  Your saved pages will appear here ✨
                </p>
              ) : (
                filteredEntries.map((entry) => {
                  const active = entry.id === draft.id;
                  return (
                    <button
                      key={entry.id}
                      onClick={() => {
                        setSelectedEntryId(entry.id);
                        setDraftDateOverride(null);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl border transition ${
                        active
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                          : 'bg-[var(--bg-page)]/40 border-[var(--border-color)] hover:bg-[var(--bg-card-alt)]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                        <span>{formatShortDate(entry.date)}</span>
                        <span>{MOOD_MAP[entry.mood]?.emoji}</span>
                      </div>
                      <div className="font-bold text-xs text-[var(--text-main)] truncate mt-0.5">
                        {entry.title || 'Untitled Page'}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Main 1-Click Serene Writing Canvas */}
        <div className="xl:col-span-9">
          <div
            style={{
              backgroundColor: preferences.darkMode
                ? 'var(--bg-card)'
                : draft.pageColor || activeTemplate.defaultPageColor,
            }}
            className={`diary-card relative p-5 sm:p-8 overflow-hidden ${paperClass}`}
          >
            {/* Optional Washi Tapes */}
            {draft.washiTapes.map((wt) => {
              const posClass =
                wt.position === 'top-left'
                  ? 'top-1 left-6'
                  : wt.position === 'top-right'
                  ? 'top-1 right-6'
                  : 'top-0 left-1/2 -translate-x-1/2';
              return <WashiTapeStrip key={wt.id} pattern={wt.pattern} rotation={wt.rotation} className={`absolute z-10 ${posClass}`} />;
            })}

            {/* Optional Stickers */}
            {draft.stickers.map((st) => (
              <div
                key={st.id}
                style={{ left: `${st.x}%`, top: `${st.y}%`, transform: `rotate(${st.rotation}deg)` }}
                className="absolute z-10 cursor-pointer"
                onClick={() => updateDraft({ stickers: draft.stickers.filter((s) => s.id !== st.id) })}
                title="Click sticker to remove"
              >
                <StickerGraphic stickerId={st.stickerId} size={42} />
              </div>
            ))}

            {/* Clean Top Meta Row: Date + Mood + Fav/Pin/PDF/Delete */}
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border-color)]/70">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={draft.date}
                  onChange={(e) => updateDraft({ date: e.target.value, dayOfWeek: getDayOfWeek(e.target.value) })}
                  className="px-2.5 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]/90 text-xs font-bold outline-none"
                />
                <select
                  value={draft.mood}
                  onChange={(e) => updateDraft({ mood: e.target.value as MoodId })}
                  className="px-2.5 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]/90 text-xs font-bold outline-none"
                >
                  {MOODS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.emoji} {m.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowDetails((d) => !d)}
                  className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-[var(--text-muted)] hover:bg-[var(--bg-card-alt)] transition"
                >
                  {showDetails ? 'Hide details' : '+ Tags / Details'}
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateDraft({ isFavorite: !draft.isFavorite })}
                  className={`p-2 rounded-xl border transition ${
                    draft.isFavorite
                      ? 'bg-rose-100 border-rose-300 text-rose-600'
                      : 'bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-muted)]'
                  }`}
                  title="Favourite"
                >
                  <Heart className={`w-4 h-4 ${draft.isFavorite ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => updateDraft({ isPinned: !draft.isPinned })}
                  className={`p-2 rounded-xl border transition ${
                    draft.isPinned
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                      : 'bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-muted)]'
                  }`}
                  title="Pin"
                >
                  <Pin className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportEntryToPdf(draft);
                    showToast('Exported PDF 📄');
                  }}
                  className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-main)] hover:bg-[var(--accent-soft)]"
                  title="Export entry as PDF"
                >
                  <FileDown className="w-4 h-4" />
                </button>
                {entryExistsInDb && (
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'Delete this entry?',
                        message: 'This diary page will be permanently deleted.',
                        onConfirm: async () => {
                          await deleteEntry(draft.id);
                          handleNewEntry();
                        },
                      })
                    }
                    className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-rose-500 hover:bg-rose-50"
                    title="Delete entry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Optional Style & Decor Toolbar (hidden unless toggled!) */}
            {showCompanion && (
              <div className="relative z-20">
                <GentleCompanionDrawer
                  contentHtml={draft.contentHtml}
                  mood={draft.mood}
                  tags={draft.tags}
                  onPickTitle={(t) => {
                    updateDraft({ title: t });
                    showToast('Title applied ✨');
                  }}
                  onInsertPrompt={(q) =>
                    updateDraft({
                      contentHtml: `${draft.contentHtml || ''}<p><em>${q}</em></p><p></p>`,
                    })
                  }
                  onClose={() => setShowCompanion(false)}
                />
              </div>
            )}

            {showStyleToolbar && (
              <div className="relative z-20 mb-5 p-4 rounded-2xl bg-[var(--bg-card)]/95 border border-[var(--border-color)] space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold text-[var(--text-muted)]">Paper:</span>
                  {PAGE_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => updateDraft({ pageColor: c.value })}
                      style={{ backgroundColor: c.value }}
                      title={c.label}
                      className={`w-6 h-6 rounded-full border-2 ${
                        draft.pageColor === c.value ? 'border-[var(--accent)] scale-110' : 'border-black/15'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-[var(--text-muted)] mr-1">Stickers:</span>
                  {STICKERS.slice(0, 10).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleAddSticker(st.id)}
                      className="p-1 rounded-lg border border-[var(--border-color)] hover:bg-[var(--accent-soft)]"
                    >
                      <StickerGraphic stickerId={st.id} size={24} />
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-[var(--text-muted)] mr-1">Tape:</span>
                  {WASHI_PATTERNS.map((wp) => (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => handleAddWashi(wp.id)}
                      className="px-2 py-1 rounded-lg border border-[var(--border-color)] text-[11px] font-semibold flex items-center gap-1 hover:bg-[var(--accent-soft)]"
                    >
                      <span className={`w-4 h-2.5 rounded-xs washi-${wp.id}`} />
                      <span>{wp.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Optional Tags / Location / Weather (hidden unless toggled) */}
            {showDetails && (
              <div className="relative z-20 mb-4 p-3.5 rounded-2xl bg-[var(--bg-card)]/85 border border-[var(--border-color)] space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={draft.weather}
                    onChange={(e) => updateDraft({ weather: e.target.value })}
                    placeholder="Weather (optional)..."
                    className="px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs outline-none"
                  />
                  <input
                    type="text"
                    value={draft.location}
                    onChange={(e) => updateDraft({ location: e.target.value })}
                    placeholder="Location (optional)..."
                    className="px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs outline-none"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {draft.tags.map((tag) => (
                    <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold">
                      #{tag}
                      <button type="button" onClick={() => updateDraft({ tags: draft.tags.filter((t) => t !== tag) })}>
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  <form onSubmit={handleAddTag}>
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      placeholder="+ tag (Enter)"
                      className="px-2.5 py-1 rounded-full border border-dashed border-[var(--border-color)] text-xs outline-none w-28"
                    />
                  </form>
                </div>
              </div>
            )}

            {/* Title (optional, effortless) */}
            <input
              type="text"
              value={draft.title}
              onChange={(e) => updateDraft({ title: e.target.value })}
              placeholder="Title (optional)..."
              className="relative z-20 w-full bg-transparent font-hand text-3xl sm:text-4xl font-bold text-[var(--text-main)] placeholder:text-[var(--text-muted)]/45 outline-none mb-4"
            />

            {/* Free Writing Editor */}
            <div className="relative z-20 mb-5">
              <RichTextEditor
                key={draft.id}
                value={draft.contentHtml}
                onChange={(html) => updateDraft({ contentHtml: html })}
                paperClass={paperClass}
                placeholder="Start writing right here... nothing is required, just your thoughts."
              />
            </div>

            {/* Quick Attachments Row: Photo + Voice Recording */}
            <div className="relative z-20 flex flex-wrap items-center gap-3 mb-5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--accent-soft)] text-xs font-bold flex items-center gap-1.5 transition"
              >
                <ImagePlus className="w-4 h-4 text-[var(--accent)]" />
                <span>Add Photo</span>
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" />

              <VoiceRecorder
                compact
                onRecorded={(audioUrl, durationSec) => {
                  const next = [
                    ...(draft.voiceClips || []),
                    { id: generateId('vc'), audioUrl, durationSec, createdAt: new Date().toISOString() },
                  ];
                  updateDraft({ voiceClips: next });
                  showToast('Voice clip attached 🎙️');
                }}
              />
            </div>

            {/* Attached Voice Clips */}
            {(draft.voiceClips?.length || 0) > 0 && (
              <div className="relative z-20 space-y-2 mb-5">
                {draft.voiceClips!.map((vc) => (
                  <VoiceClipPlayer
                    key={vc.id}
                    audioUrl={vc.audioUrl}
                    durationSec={vc.durationSec}
                    onRemove={() =>
                      updateDraft({ voiceClips: draft.voiceClips?.filter((c) => c.id !== vc.id) })
                    }
                  />
                ))}
              </div>
            )}

            {/* Attached Polaroid Photos */}
            {draft.photos.length > 0 && (
              <div className="relative z-20 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-5">
                {draft.photos.map((photo) => (
                  <div
                    key={photo.id}
                    style={{ transform: `rotate(${photo.rotation}deg)` }}
                    className="bg-white dark:bg-[var(--bg-card-alt)] p-2.5 pb-3 rounded-xl shadow-md border border-[var(--border-color)] relative group"
                  >
                    <img src={photo.dataUrl} alt={photo.caption || 'Memory'} className="w-full h-40 object-cover rounded-lg" />
                    <input
                      type="text"
                      value={photo.caption}
                      onChange={(e) =>
                        updateDraft({
                          photos: draft.photos.map((p) => (p.id === photo.id ? { ...p, caption: e.target.value } : p)),
                        })
                      }
                      placeholder="Add caption..."
                      className="w-full mt-1.5 bg-transparent font-hand text-lg text-center outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => updateDraft({ photos: draft.photos.filter((p) => p.id !== photo.id) })}
                      className="absolute top-2 right-2 p-1 rounded-full bg-white/90 text-rose-500 shadow opacity-0 group-hover:opacity-100 transition"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Optional Guided Prompts */}
            {showPrompts && (
              <div className="relative z-20 pt-4 border-t border-[var(--border-color)] grid grid-cols-1 md:grid-cols-2 gap-3">
                {PROMPT_LABELS.map((p) => (
                  <div key={p.key} className="p-3 rounded-2xl bg-[var(--bg-card)]/85 border border-[var(--border-color)]">
                    <label className="block text-xs font-bold text-[var(--accent)] mb-1">{p.label}</label>
                    <textarea
                      rows={2}
                      value={draft.prompts[p.key]}
                      onChange={(e) => updatePrompt(p.key, e.target.value)}
                      placeholder={p.placeholder}
                      className="w-full bg-transparent text-xs text-[var(--text-main)] outline-none resize-y"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Template Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="diary-card max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-[var(--border-color)] flex items-center justify-between">
              <h2 className="font-hand text-3xl font-bold">Choose Page Style</h2>
              <button onClick={() => setShowTemplateModal(false)} className="p-1.5 rounded-xl hover:bg-black/5">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {TEMPLATES.map((tpl) => {
                const selected = draft.template === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl.id)}
                    style={{ backgroundColor: preferences.darkMode ? 'var(--bg-card-alt)' : tpl.defaultPageColor }}
                    className={`text-left p-4 rounded-2xl border-2 transition ${
                      selected ? 'border-[var(--accent)]' : 'border-[var(--border-color)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xl">{tpl.icon}</span>
                      {selected && <Check className="w-4 h-4 text-[var(--accent)]" />}
                    </div>
                    <div className="font-hand text-2xl font-bold">{tpl.name}</div>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{tpl.tagline}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
