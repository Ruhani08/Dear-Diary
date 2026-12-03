import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CloudSun,
  Download,
  FileDown,
  Heart,
  ImagePlus,
  LayoutTemplate,
  MapPin,
  Maximize2,
  Minimize2,
  Palette,
  Pin,
  Plus,
  Save,
  Search,
  Sparkles,
  Sticker,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  ENTRY_CATEGORIES,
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
  EntryCategory,
  JournalEntry,
  JournalPrompts,
  MoodId,
  TemplateId,
  WashiPatternId,
} from '../types/diary';
import { formatShortDate, generateId, getDayOfWeek, getTodayDateStr } from '../utils/dateUtils';
import { exportEntryToPdf } from '../utils/exportUtils';
import { downloadDataUrl, processImageFile, stripHtml } from '../utils/imageUtils';
import { RichTextEditor } from '../components/common/RichTextEditor';
import { StickerGraphic, WashiTapeStrip } from '../components/common/Decorations';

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
    stickers: [],
    washiTapes:
      tpl.id === 'pink-scrapbook'
        ? [{ id: generateId('wt'), pattern: 'pink-gingham', position: 'top-left', rotation: -5 }]
        : [],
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
  const [lastSavedTime, setLastSavedTime] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showAllPrompts, setShowAllPrompts] = useState(false);
  const [showDecorPanel, setShowDecorPanel] = useState(false);
  const [distractionFree, setDistractionFree] = useState(false);
  const [tagInput, setTagInput] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const autosaveTimerRef = useRef<number | null>(null);

  // Sync selected entry or new date override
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
      setShowTemplateModal(true);
    }
  }, [selectedEntryId, draftDateOverride]);

  // Autosave when user edits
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
    if (!draft.title.trim() && !stripHtml(draft.contentHtml) && !Object.values(draft.prompts).some((v) => v.trim())) {
      showToast('Write a title or a few words first 🌸', 'info');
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
    showToast('Diary page saved 💌');
  };

  const handleNewEntry = () => {
    const fresh = createEmptyEntry(getTodayDateStr(), preferences.defaultTemplate);
    setSelectedEntryId(null);
    setDraftDateOverride(null);
    setDraft(fresh);
    setHasUnsavedEdits(false);
    setSaveStatus('idle');
    setShowTemplateModal(true);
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
        rotation: ((draft.photos.length + i) % 3 - 1) * 2.2,
      }));
      updateDraft({ photos: [...draft.photos, ...newPhotos] });
      showToast(`Added ${newPhotos.length} photo${newPhotos.length > 1 ? 's' : ''} 📸`);
    } catch {
      showToast('Could not upload image. Please try a JPG or PNG.', 'error');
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
          y: 12 + ((count * 13) % 32),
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
      'bottom-left',
      'bottom-right',
    ];
    const pos = positions[draft.washiTapes.length % positions.length];
    updateDraft({
      washiTapes: [
        ...draft.washiTapes,
        {
          id: generateId('wt'),
          pattern,
          position: pos,
          rotation: pos.includes('left') ? -6 : pos.includes('right') ? 6 : 0,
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
  const visiblePrompts = showAllPrompts
    ? PROMPT_LABELS
    : PROMPT_LABELS.filter(
        (p) => activeTemplate.suggestedPrompts.includes(p.key) || Boolean(draft.prompts[p.key]?.trim())
      );

  const paperClass =
    activeTemplate.paperStyle === 'lined' || activeTemplate.paperStyle === 'letter'
      ? 'paper-lined'
      : activeTemplate.paperStyle === 'dotted'
      ? 'paper-dotted'
      : activeTemplate.paperStyle === 'grid'
      ? 'paper-grid'
      : activeTemplate.paperStyle === 'scrapbook'
      ? 'paper-gingham'
      : '';

  const entryExistsInDb = entries.some((e) => e.id === draft.id);

  return (
    <div className={`pb-12 ${distractionFree ? 'max-w-4xl mx-auto' : ''}`}>
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="font-hand text-4xl font-bold text-[var(--text-main)] flex items-center gap-2">
            <span>My Diary</span>
            <span className="text-xl">{activeTemplate.icon}</span>
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            Template: <strong>{activeTemplate.name}</strong> — {activeTemplate.tagline}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Save Status Indicator */}
          <div className="px-3 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-xs font-medium text-[var(--text-muted)] flex items-center gap-1.5">
            {saveStatus === 'saving' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span>Saving draft...</span>
              </>
            ) : saveStatus === 'saved' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span>Saved {lastSavedTime ? `at ${lastSavedTime}` : ''}</span>
              </>
            ) : (
              <span>New blank page</span>
            )}
          </div>

          <button
            onClick={() => setShowTemplateModal(true)}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-[var(--accent-soft)] text-xs font-bold flex items-center gap-1.5 transition"
          >
            <LayoutTemplate className="w-4 h-4 text-[var(--accent)]" />
            <span>Templates (10)</span>
          </button>

          <button
            onClick={() => setDistractionFree((d) => !d)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-[var(--accent-soft)] text-xs font-bold flex items-center gap-1.5 transition"
            title="Toggle distraction-free writing"
          >
            {distractionFree ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{distractionFree ? 'Exit Focus' : 'Focus Mode'}</span>
          </button>

          <button
            onClick={handleNewEntry}
            className="px-3.5 py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>New Page</span>
          </button>

          <button
            onClick={handleManualSave}
            className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
          >
            <Save className="w-4 h-4" />
            <span>Save</span>
          </button>
        </div>
      </div>

      <div className={`grid gap-6 ${distractionFree ? 'grid-cols-1' : 'grid-cols-1 xl:grid-cols-12'}`}>
        {/* Left Entry List Sidebar */}
        {!distractionFree && (
          <div className="xl:col-span-3 space-y-3">
            <div className="diary-card p-3.5">
              <div className="relative mb-3">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search entries or #tags..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-xs outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                {filteredEntries.length === 0 ? (
                  <div className="text-center py-8 text-xs text-[var(--text-muted)]">
                    {entries.length === 0
                      ? 'Your entries will appear here as you write ✨'
                      : 'No matching entries found.'}
                  </div>
                ) : (
                  filteredEntries.map((entry) => {
                    const active = entry.id === draft.id;
                    const m = MOOD_MAP[entry.mood];
                    return (
                      <button
                        key={entry.id}
                        onClick={() => {
                          setSelectedEntryId(entry.id);
                          setDraftDateOverride(null);
                        }}
                        className={`w-full text-left p-3 rounded-2xl border transition ${
                          active
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)] shadow-xs'
                            : 'bg-[var(--bg-page)]/40 border-[var(--border-color)] hover:bg-[var(--bg-card-alt)]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mb-1">
                          <span>{formatShortDate(entry.date)}</span>
                          <div className="flex items-center gap-1">
                            {entry.isPinned && <Pin className="w-3 h-3 text-[var(--accent)]" />}
                            {entry.isFavorite && <Heart className="w-3 h-3 text-rose-500 fill-current" />}
                            <span>{m?.emoji}</span>
                          </div>
                        </div>
                        <div className="font-bold text-sm text-[var(--text-main)] truncate">
                          {entry.title || 'Untitled Page'}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                          {TEMPLATE_MAP[entry.template]?.icon} {TEMPLATE_MAP[entry.template]?.name}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Diary Page Canvas */}
        <div className={distractionFree ? 'col-span-1' : 'xl:col-span-9'}>
          <div
            style={{
              backgroundColor: preferences.darkMode ? 'var(--bg-card)' : draft.pageColor || activeTemplate.defaultPageColor,
            }}
            className={`diary-card relative p-5 sm:p-8 overflow-hidden ${paperClass}`}
          >
            {/* Washi Tapes placed on page */}
            {draft.washiTapes.map((wt) => {
              const posClass =
                wt.position === 'top-left'
                  ? 'top-1 left-6'
                  : wt.position === 'top-right'
                  ? 'top-1 right-6'
                  : wt.position === 'top-center'
                  ? '-top-1 left-1/2 -translate-x-1/2'
                  : wt.position === 'bottom-left'
                  ? 'bottom-2 left-6'
                  : 'bottom-2 right-6';
              return (
                <WashiTapeStrip
                  key={wt.id}
                  pattern={wt.pattern}
                  rotation={wt.rotation}
                  className={`absolute z-10 ${posClass}`}
                />
              );
            })}

            {/* Stickers placed on page */}
            {draft.stickers.map((st) => (
              <div
                key={st.id}
                style={{
                  left: `${st.x}%`,
                  top: `${st.y}%`,
                  transform: `rotate(${st.rotation}deg) scale(${st.scale})`,
                }}
                className="absolute z-10 group cursor-pointer"
                onClick={() => {
                  updateDraft({ stickers: draft.stickers.filter((s) => s.id !== st.id) });
                }}
                title="Click sticker to remove"
              >
                <StickerGraphic stickerId={st.stickerId} size={46} />
              </div>
            ))}

            {/* Entry Header Toolbar */}
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-[var(--border-color)]">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={draft.date}
                  onChange={(e) =>
                    updateDraft({ date: e.target.value, dayOfWeek: getDayOfWeek(e.target.value) })
                  }
                  className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]/90 text-xs font-bold outline-none"
                />
                <span className="px-3 py-1.5 rounded-xl bg-[var(--bg-card-alt)] text-xs font-semibold text-[var(--secondary)]">
                  {getDayOfWeek(draft.date)}
                </span>
                <select
                  value={draft.category}
                  onChange={(e) => updateDraft({ category: e.target.value as EntryCategory })}
                  className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]/90 text-xs font-semibold outline-none"
                >
                  {ENTRY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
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
                  title="Favourite entry"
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
                  title="Pin entry"
                >
                  <Pin className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowDecorPanel((s) => !s)}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                    showDecorPanel
                      ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                      : 'bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-main)]'
                  }`}
                >
                  <Sticker className="w-4 h-4" />
                  <span>Decorate</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportEntryToPdf(draft);
                    showToast('Exported entry as PDF 📄');
                  }}
                  className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-[var(--accent-soft)] text-[var(--text-main)] transition"
                  title="Export entry as PDF"
                >
                  <FileDown className="w-4 h-4" />
                </button>
                {entryExistsInDb && (
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'Delete this diary page?',
                        message: 'This page and its attached photos will be permanently deleted.',
                        onConfirm: async () => {
                          await deleteEntry(draft.id);
                          handleNewEntry();
                        },
                      })
                    }
                    className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-rose-100 text-rose-500 transition"
                    title="Delete entry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Collapsible Decor Panel (Background, Stickers, Washi Tape) */}
            {showDecorPanel && (
              <div className="relative z-20 mb-6 p-4 rounded-2xl bg-[var(--bg-card)]/95 border border-[var(--border-color)] shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5" /> Personal Touches
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowDecorPanel(false)}
                    className="text-xs text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  >
                    Close
                  </button>
                </div>

                {/* Page Colors */}
                <div>
                  <div className="text-xs font-semibold mb-1.5">Page Paper Color</div>
                  <div className="flex flex-wrap gap-2">
                    {PAGE_COLORS.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => updateDraft({ pageColor: c.value })}
                        title={c.label}
                        style={{ backgroundColor: c.value }}
                        className={`w-7 h-7 rounded-full border-2 transition ${
                          draft.pageColor === c.value ? 'border-[var(--accent)] scale-110' : 'border-black/15'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Stickers */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold">Add Stickers (click placed sticker to remove)</span>
                    {draft.stickers.length > 0 && (
                      <button
                        type="button"
                        onClick={() => updateDraft({ stickers: [] })}
                        className="text-[11px] text-rose-500 hover:underline"
                      >
                        Clear stickers
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {STICKERS.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handleAddSticker(st.id)}
                        title={`Add ${st.label}`}
                        className="p-1.5 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)] transition"
                      >
                        <StickerGraphic stickerId={st.id} size={28} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Washi Tapes */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold">Add Washi Tape</span>
                    {draft.washiTapes.length > 0 && (
                      <button
                        type="button"
                        onClick={() => updateDraft({ washiTapes: [] })}
                        className="text-[11px] text-rose-500 hover:underline"
                      >
                        Remove tape
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {WASHI_PATTERNS.map((wp) => (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => handleAddWashi(wp.id)}
                        className="px-2.5 py-1.5 rounded-xl border border-[var(--border-color)] text-[11px] font-semibold flex items-center gap-1.5 hover:bg-[var(--accent-soft)] transition"
                      >
                        <span className={`w-6 h-3 rounded-xs washi-${wp.id}`} />
                        <span>{wp.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Template Header Accent */}
            {draft.template === 'letter' && (
              <div className="font-hand text-2xl text-[var(--accent)] mb-2">Dear Me, 💌</div>
            )}
            {draft.template === 'travel' && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg border-2 border-dashed border-[var(--secondary)] text-xs font-bold text-[var(--secondary)] mb-3">
                ✈️ POSTCARD MEMORY • {draft.location || 'Somewhere Special'}
              </div>
            )}

            {/* Entry Title */}
            <input
              type="text"
              value={draft.title}
              onChange={(e) => updateDraft({ title: e.target.value })}
              placeholder="Give today's page a sweet title..."
              className="relative z-20 w-full bg-transparent font-hand text-3xl sm:text-4xl font-bold text-[var(--text-main)] placeholder:text-[var(--text-muted)]/50 outline-none mb-4"
            />

            {/* Basic Details: Mood, Weather, Location */}
            <div className="relative z-20 grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
              {/* Mood Dropdown/Pills */}
              <div className="p-3 rounded-2xl bg-[var(--bg-card)]/85 border border-[var(--border-color)]">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] block mb-1.5">
                  Mood
                </label>
                <select
                  value={draft.mood}
                  onChange={(e) => updateDraft({ mood: e.target.value as MoodId })}
                  className="w-full bg-transparent text-sm font-bold text-[var(--text-main)] outline-none"
                >
                  {MOODS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.emoji} {m.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Weather */}
              <div className="p-3 rounded-2xl bg-[var(--bg-card)]/85 border border-[var(--border-color)] flex items-center gap-2">
                <CloudSun className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <div className="flex-1 min-w-0">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                    Weather (optional)
                  </label>
                  <input
                    type="text"
                    value={draft.weather}
                    onChange={(e) => updateDraft({ weather: e.target.value })}
                    placeholder="Sunny, rainy, cozy..."
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>

              {/* Location */}
              <div className="p-3 rounded-2xl bg-[var(--bg-card)]/85 border border-[var(--border-color)] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <div className="flex-1 min-w-0">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                    Location (optional)
                  </label>
                  <input
                    type="text"
                    value={draft.location}
                    onChange={(e) => updateDraft({ location: e.target.value })}
                    placeholder="Cafe, bedroom, park..."
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="relative z-20 flex flex-wrap items-center gap-2 mb-6">
              <Tag className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              {draft.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => updateDraft({ tags: draft.tags.filter((t) => t !== tag) })}
                    className="hover:text-rose-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <form onSubmit={handleAddTag} className="inline-flex items-center">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="+ add tag"
                  className="px-2.5 py-1 rounded-full border border-dashed border-[var(--border-color)] bg-[var(--bg-card)]/70 text-xs outline-none focus:border-[var(--accent)] w-28"
                />
              </form>
            </div>

            {/* Photo Diary Polaroid Strip */}
            <div className="relative z-20 mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Photographs & Keepsakes
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-[var(--accent-soft)] text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>Add Photos</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </div>

              {draft.photos.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 py-2">
                  {draft.photos.map((photo) => (
                    <div
                      key={photo.id}
                      style={{ transform: `rotate(${photo.rotation}deg)` }}
                      className="bg-white dark:bg-[var(--bg-card-alt)] p-3 pb-4 rounded-xl shadow-md border border-[var(--border-color)] relative group"
                    >
                      <WashiTapeStrip pattern="blush-dots" rotation={-3} className="mx-auto -mt-5 mb-2 w-20 h-4" />
                      <img
                        src={photo.dataUrl}
                        alt={photo.caption || 'Diary memory'}
                        className="w-full h-44 object-cover rounded-lg"
                      />
                      <input
                        type="text"
                        value={photo.caption}
                        onChange={(e) =>
                          updateDraft({
                            photos: draft.photos.map((p) =>
                              p.id === photo.id ? { ...p, caption: e.target.value } : p
                            ),
                          })
                        }
                        placeholder="Write a sweet caption..."
                        className="w-full mt-2 bg-transparent font-hand text-lg text-center text-[var(--text-main)] outline-none"
                      />
                      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                        <button
                          type="button"
                          onClick={() => downloadDataUrl(photo.dataUrl, `diary-photo-${draft.date}.jpg`)}
                          className="p-1.5 rounded-full bg-white/90 text-slate-700 shadow-xs"
                          title="Download photo"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft({ photos: draft.photos.filter((p) => p.id !== photo.id) })
                          }
                          className="p-1.5 rounded-full bg-white/90 text-rose-500 shadow-xs"
                          title="Remove photo"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Free Writing Editor */}
            <div className="relative z-20 mb-6">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Free Writing
              </div>
              <RichTextEditor
                key={draft.id}
                value={draft.contentHtml}
                onChange={(html) => updateDraft({ contentHtml: html })}
                paperClass={paperClass}
              />
            </div>

            {/* Optional Journal Prompts */}
            <div className="relative z-20 mb-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" /> Gentle Prompts (All Optional)
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllPrompts((s) => !s)}
                  className="text-xs font-bold text-[var(--accent)] hover:underline"
                >
                  {showAllPrompts ? 'Show Template Prompts Only' : 'Show All 9 Prompts'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {visiblePrompts.map((p) => (
                  <div
                    key={p.key}
                    className="p-3.5 rounded-2xl bg-[var(--bg-card)]/85 border border-[var(--border-color)]"
                  >
                    <label className="block text-xs font-bold text-[var(--accent)] mb-1.5">
                      {p.label}
                    </label>
                    <textarea
                      rows={2}
                      value={draft.prompts[p.key]}
                      onChange={(e) => updatePrompt(p.key, e.target.value)}
                      placeholder={p.placeholder}
                      className="w-full bg-transparent text-sm text-[var(--text-main)] outline-none resize-y"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Handwritten Note Sticky Box */}
            <div className="relative z-20 p-4 rounded-2xl bg-[var(--bg-card-alt)]/80 border-2 border-dashed border-[var(--border-color)]">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--secondary)] block mb-1">
                Handwritten Margin Note
              </label>
              <input
                type="text"
                value={draft.handwrittenNote}
                onChange={(e) => updateDraft({ handwrittenNote: e.target.value })}
                placeholder="Write a tiny handwritten PS or doodle note..."
                className="w-full bg-transparent font-hand text-2xl text-[var(--text-main)] outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 10 Templates Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="diary-card max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-[var(--border-color)] flex items-center justify-between bg-[var(--bg-card-alt)]/60">
              <div>
                <h2 className="font-hand text-3xl font-bold">Choose a Journal Page Template</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Every template styles your page paper and suggested prompts—switch anytime!
                </p>
              </div>
              <button
                onClick={() => setShowTemplateModal(false)}
                className="p-2 rounded-xl hover:bg-black/5 text-[var(--text-muted)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {TEMPLATES.map((tpl) => {
                const selected = draft.template === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl.id)}
                    style={{ backgroundColor: preferences.darkMode ? 'var(--bg-card-alt)' : tpl.defaultPageColor }}
                    className={`text-left p-4 rounded-2xl border-2 transition hover:-translate-y-0.5 ${
                      selected
                        ? 'border-[var(--accent)] ring-2 ring-[var(--accent-soft)]'
                        : 'border-[var(--border-color)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">{tpl.icon}</span>
                      {selected && (
                        <span className="px-2 py-0.5 rounded-full bg-[var(--accent)] text-white text-[10px] font-bold">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="font-hand text-2xl font-bold text-[var(--text-main)]">{tpl.name}</div>
                    <p className="text-xs text-[var(--text-muted)] mt-1">{tpl.tagline}</p>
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
