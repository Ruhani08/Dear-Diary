import React, { useRef, useState } from 'react';
import {
  FilePlus2,
  ImagePlus,
  LayoutGrid,
  PenLine,
  Plus,
  Save,
  Scissors,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { PAGE_COLORS, STICKERS, TEMPLATES, WASHI_PATTERNS } from '../../data/constants';
import { useDiary } from '../../context/DiaryContext';
import type { CreateTab, TemplateId, VisionBoard, VisionBoardCard, WashiPatternId } from '../../types/diary';
import { generateId, getTodayDateStr } from '../../utils/dateUtils';
import { processImageFile } from '../../utils/imageUtils';
import { validateImageFile } from '../../utils/mediaValidation';
import { ScrapbookStudioPage } from '../ScrapbookStudioPage';
import { StickerGraphic, WashiTapeStrip } from '../../components/common/Decorations';

const VISION_TEMPLATES: { name: string; bg: string; cards: Omit<VisionBoardCard, 'id'>[] }[] = [
  {
    name: 'Soft Girl Era',
    bg: '#FFF3F6',
    cards: [
      { title: 'Slow Mornings', affirmation: 'Peace over rush', category: 'Self-Love', color: '#FFFDF8', x: 36, y: 36, width: 210, height: 120, rotation: -2, stickerId: 'bow' },
      { title: 'Creative Joy', affirmation: 'Make art for me', category: 'Creativity', color: '#FCE8EE', x: 280, y: 60, width: 220, height: 125, rotation: 2, stickerId: 'blossom' },
    ],
  },
  {
    name: 'Dream Travels',
    bg: '#FAF3E7',
    cards: [
      { title: 'New Cities', affirmation: 'Collect sunrises', category: 'Travel', color: '#FFFFFF', x: 50, y: 45, width: 215, height: 125, rotation: -3, stickerId: 'stamp' },
      { title: 'Film Memories', affirmation: 'Notice beauty everywhere', category: 'Creativity', color: '#FFF7E8', x: 300, y: 80, width: 215, height: 125, rotation: 2, stickerId: 'daisy' },
    ],
  },
];

export const CreateHubPage: React.FC = () => {
  const {
    createTab,
    setCreateTab,
    visionBoards,
    saveVisionBoard,
    deleteVisionBoard,
    customPages,
    saveCustomPage,
    deleteCustomPage,
    saveEntry,
    openEntryById,
    requestConfirm,
    showToast,
  } = useDiary();

  // Interactive Vision Board State
  const [activeBoard, setActiveBoard] = useState<VisionBoard>(
    () =>
      visionBoards[0] || {
        id: generateId('vb'),
        title: 'My Dream Vision Board',
        year: String(new Date().getFullYear()),
        backgroundColor: '#FFF4F7',
        cards: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
  );
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [cardTitle, setCardTitle] = useState('');
  const [cardAffirmation, setCardAffirmation] = useState('');
  const [cardCategory, setCardCategory] = useState('Self-Love');
  const [cardSticker, setCardSticker] = useState('sparkle');
  const [cardImage, setCardImage] = useState<string | undefined>(undefined);
  const vbFileRef = useRef<HTMLInputElement>(null);
  const vbCanvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);

  // Custom Journal Page Builder state
  const [cpName, setCpName] = useState('');
  const [cpBase, setCpBase] = useState<TemplateId>('pink-scrapbook');
  const [cpColor, setCpColor] = useState('#FFF3F6');
  const [cpHeader, setCpHeader] = useState('A gentle page made just for me ♡');
  const [cpSticker, setCpSticker] = useState('bow');
  const [cpTape, setCpTape] = useState<WashiPatternId>('pink-gingham');

  const tabs: { id: CreateTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'scrapbook', label: 'Scrapbook Studio', icon: Scissors },
    { id: 'vision', label: 'Vision Board', icon: LayoutGrid },
    { id: 'custom-pages', label: 'Custom Journal Pages', icon: FilePlus2 },
  ];

  const selectedCard = activeBoard.cards.find((c) => c.id === selectedCardId) || null;

  const updateCard = (id: string, patch: Partial<VisionBoardCard>) => {
    setActiveBoard((b) => ({
      ...b,
      cards: b.cards.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const handleAddVisionCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardTitle.trim()) return;
    const count = activeBoard.cards.length;
    const newCard: VisionBoardCard = {
      id: generateId('vbc'),
      title: cardTitle.trim(),
      affirmation: cardAffirmation.trim(),
      category: cardCategory,
      imageUrl: cardImage,
      color: '#FFFDFB',
      x: 40 + (count % 3) * 235,
      y: 40 + Math.floor(count / 3) * 190,
      width: 220,
      height: cardImage ? 225 : 130,
      rotation: ((count % 3) - 1) * 1.8,
      stickerId: cardSticker,
    };
    const updated: VisionBoard = {
      ...activeBoard,
      cards: [...activeBoard.cards, newCard],
      updatedAt: new Date().toISOString(),
    };
    setActiveBoard(updated);
    setSelectedCardId(newCard.id);
    await saveVisionBoard(updated);
    setCardTitle('');
    setCardAffirmation('');
    setCardImage(undefined);
    showToast('Added to Vision Board ✨');
  };

  const applyVisionTemplate = async (tpl: (typeof VISION_TEMPLATES)[number]) => {
    const updated: VisionBoard = {
      ...activeBoard,
      backgroundColor: tpl.bg,
      templateName: tpl.name,
      cards: [
        ...activeBoard.cards,
        ...tpl.cards.map((c) => ({ ...c, id: generateId('vbc') })),
      ],
      updatedAt: new Date().toISOString(),
    };
    setActiveBoard(updated);
    await saveVisionBoard(updated);
    showToast(`Applied "${tpl.name}" template ✨`);
  };

  const handlePointerDownCard = (e: React.PointerEvent, card: VisionBoardCard, idx: number) => {
    e.stopPropagation();
    setSelectedCardId(card.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      id: card.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: card.x ?? 40 + (idx % 3) * 235,
      origY: card.y ?? 40 + Math.floor(idx / 3) * 190,
    };
  };

  const handlePointerMoveCard = (e: React.PointerEvent) => {
    if (!dragRef.current || !vbCanvasRef.current) return;
    const rect = vbCanvasRef.current.getBoundingClientRect();
    const scaleX = 820 / rect.width;
    const scaleY = 540 / rect.height;
    const dx = (e.clientX - dragRef.current.startX) * scaleX;
    const dy = (e.clientY - dragRef.current.startY) * scaleY;
    updateCard(dragRef.current.id, {
      x: Math.round(dragRef.current.origX + dx),
      y: Math.round(dragRef.current.origY + dy),
    });
  };

  const handlePointerUpCard = () => {
    dragRef.current = null;
  };

  const handleCreateCustomPage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cpName.trim()) return;
    await saveCustomPage({
      id: generateId('cpage'),
      name: cpName.trim(),
      baseTemplate: cpBase,
      pageColor: cpColor,
      headerNote: cpHeader.trim(),
      stickers: [{ id: generateId('st'), stickerId: cpSticker, x: 86, y: 12, rotation: 8, scale: 1 }],
      washiTapes: [{ id: generateId('wt'), pattern: cpTape, position: 'top-left', rotation: -5 }],
      createdAt: new Date().toISOString(),
    });
    setCpName('');
    showToast('Custom journal page template saved 🎀');
  };

  const handleWriteWithCustomPage = async (cpId: string) => {
    const cp = customPages.find((p) => p.id === cpId);
    if (!cp) return;
    const today = getTodayDateStr();
    const now = new Date().toISOString();
    const entryId = generateId('entry');
    await saveEntry({
      id: entryId,
      title: '',
      date: today,
      dayOfWeek: new Date(today + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' }),
      mood: 'peaceful',
      weather: '',
      location: '',
      tags: [],
      category: 'Creative',
      template: cp.baseTemplate,
      pageColor: cp.pageColor,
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
      contentHtml: cp.headerNote ? `<p><em>${cp.headerNote}</em></p><p></p>` : '',
      handwrittenNote: '',
      photos: [],
      voiceClips: [],
      stickers: cp.stickers,
      washiTapes: cp.washiTapes,
      isFavorite: false,
      isPinned: false,
      createdAt: now,
      updatedAt: now,
    });
    openEntryById(entryId);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-hand text-4xl font-bold text-[var(--text-main)]">Create</h1>
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = createTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setCreateTab(t.id)}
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

      {createTab === 'scrapbook' && <ScrapbookStudioPage />}

      {/* INTERACTIVE VISION BOARD */}
      {createTab === 'vision' && (
        <div className="space-y-5">
          {/* Board Switcher & Actions */}
          <div className="diary-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={activeBoard.title}
                onChange={(e) => setActiveBoard((b) => ({ ...b, title: e.target.value }))}
                className="font-hand text-3xl font-bold bg-transparent outline-none border-b border-dashed border-[var(--border-color)]"
              />
              <button
                onClick={async () => {
                  await saveVisionBoard({ ...activeBoard, updatedAt: new Date().toISOString() });
                  showToast('Vision board saved ✨');
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold flex items-center gap-1"
              >
                <Save className="w-3.5 h-3.5" /> Save Board
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 items-center">
              {visionBoards.map((vb) => (
                <button
                  key={vb.id}
                  onClick={() => {
                    setActiveBoard(vb);
                    setSelectedCardId(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    vb.id === activeBoard.id ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-[var(--border-color)]'
                  }`}
                >
                  {vb.title}
                </button>
              ))}
              <button
                onClick={() =>
                  setActiveBoard({
                    id: generateId('vb'),
                    title: 'New Vision Board',
                    year: String(new Date().getFullYear()),
                    backgroundColor: '#FFF4F7',
                    cards: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  })
                }
                className="px-3 py-1.5 rounded-xl border border-dashed border-[var(--border-color)] text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> New Board
              </button>
            </div>
          </div>

          {/* Add Card + Templates + Background */}
          <form onSubmit={handleAddVisionCard} className="diary-card p-5 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                value={cardTitle}
                onChange={(e) => setCardTitle(e.target.value)}
                placeholder="Vision title or goal..."
                required
                className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
              <input
                type="text"
                value={cardAffirmation}
                onChange={(e) => setCardAffirmation(e.target.value)}
                placeholder="Caption or affirmation..."
                className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
              <select
                value={cardCategory}
                onChange={(e) => setCardCategory(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs font-bold"
              >
                {['Self-Love', 'Travel', 'Career & Study', 'Lifestyle', 'Creativity', 'Relationships'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={cardSticker}
                onChange={(e) => setCardSticker(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs font-bold"
              >
                {STICKERS.map((s) => (
                  <option key={s.id} value={s.id}>Sticker: {s.label}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => vbFileRef.current?.click()}
                  className="px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs font-bold flex items-center gap-1.5"
                >
                  <ImagePlus className="w-4 h-4 text-[var(--accent)]" /> {cardImage ? 'Photo Ready' : 'Upload Photo'}
                </button>
                <input
                  ref={vbFileRef}
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f && !validateImageFile(f)) setCardImage(await processImageFile(f, 900));
                  }}
                  className="hidden"
                />

                <span className="text-xs text-[var(--text-muted)] ml-2">Board Bg:</span>
                {PAGE_COLORS.slice(0, 5).map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setActiveBoard((b) => ({ ...b, backgroundColor: c.value }))}
                    style={{ backgroundColor: c.value }}
                    className={`w-6 h-6 rounded-full border-2 ${
                      activeBoard.backgroundColor === c.value ? 'border-[var(--accent)]' : 'border-black/15'
                    }`}
                  />
                ))}

                {VISION_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.name}
                    type="button"
                    onClick={() => applyVisionTemplate(tpl)}
                    className="px-2.5 py-1 rounded-full bg-[var(--bg-card-alt)] text-[11px] font-bold"
                  >
                    + {tpl.name}
                  </button>
                ))}
              </div>

              <button type="submit" className="px-5 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold">
                Add to Board
              </button>
            </div>
          </form>

          {/* Selected Card Resize/Rotate Controls */}
          {selectedCard && (
            <div className="diary-card p-3.5 flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-card-alt)]/60">
              <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
                <span>Selected: {selectedCard.title}</span>
                <label className="flex items-center gap-2">
                  Size:
                  <input
                    type="range"
                    min={150}
                    max={340}
                    value={selectedCard.width || 220}
                    onChange={(e) => {
                      const w = Number(e.target.value);
                      updateCard(selectedCard.id, {
                        width: w,
                        height: selectedCard.imageUrl ? Math.round(w * 1.05) : Math.round(w * 0.6),
                      });
                    }}
                  />
                </label>
                <label className="flex items-center gap-2">
                  Tilt:
                  <input
                    type="range"
                    min={-15}
                    max={15}
                    value={selectedCard.rotation || 0}
                    onChange={(e) => updateCard(selectedCard.id, { rotation: Number(e.target.value) })}
                  />
                </label>
              </div>
              <button
                onClick={() => {
                  setActiveBoard((b) => ({ ...b, cards: b.cards.filter((c) => c.id !== selectedCard.id) }));
                  setSelectedCardId(null);
                }}
                className="text-xs font-bold text-rose-500 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove Card
              </button>
            </div>
          )}

          {/* Draggable Vision Board Canvas */}
          <div className="diary-card p-3 overflow-x-auto">
            <div
              ref={vbCanvasRef}
              onClick={() => setSelectedCardId(null)}
              style={{ backgroundColor: activeBoard.backgroundColor, aspectRatio: '820 / 540' }}
              className="relative w-full min-w-[600px] rounded-2xl border-2 border-dashed border-[var(--border-color)] overflow-hidden paper-dotted select-none"
            >
              {activeBoard.cards.length === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-6">
                  <StickerGraphic stickerId="sparkle" size={50} />
                  <p className="font-hand text-3xl text-slate-600 mt-2">Drag &amp; arrange your dream vision board!</p>
                  <p className="text-xs text-slate-500">Add cards or pick a template above, then drag anywhere.</p>
                </div>
              )}

              {activeBoard.cards.map((c, idx) => {
                const w = c.width || 220;
                const h = c.height || (c.imageUrl ? 225 : 130);
                const x = c.x ?? 40 + (idx % 3) * 235;
                const y = c.y ?? 40 + Math.floor(idx / 3) * 190;
                const isSel = c.id === selectedCardId;

                return (
                  <div
                    key={c.id}
                    onPointerDown={(e) => handlePointerDownCard(e, c, idx)}
                    onPointerMove={handlePointerMoveCard}
                    onPointerUp={handlePointerUpCard}
                    style={{
                      left: `${(x / 820) * 100}%`,
                      top: `${(y / 540) * 100}%`,
                      width: `${(w / 820) * 100}%`,
                      minHeight: `${(h / 540) * 100}%`,
                      transform: `rotate(${c.rotation || 0}deg)`,
                      backgroundColor: c.color || '#FFFDFB',
                    }}
                    className={`absolute p-3 rounded-2xl shadow-md border border-[var(--border-color)] cursor-move touch-none text-slate-800 ${
                      isSel ? 'ring-2 ring-[var(--accent)] z-20' : 'z-10'
                    }`}
                  >
                    {c.stickerId && (
                      <div className="absolute -top-3 -right-2">
                        <StickerGraphic stickerId={c.stickerId} size={30} />
                      </div>
                    )}
                    {c.imageUrl && (
                      <img src={c.imageUrl} alt={c.title} className="w-full h-28 object-cover rounded-xl mb-2 pointer-events-none" />
                    )}
                    <div className="text-[9px] font-bold uppercase tracking-wider text-[var(--accent)]">{c.category}</div>
                    <div className="font-hand text-xl font-bold leading-tight">{c.title}</div>
                    {c.affirmation && <p className="text-[11px] text-slate-600 italic mt-0.5">{c.affirmation}</p>}
                  </div>
                );
              })}
            </div>
          </div>

          {visionBoards.length > 1 && (
            <div className="text-right">
              <button
                onClick={() =>
                  requestConfirm({
                    title: 'Delete Vision Board?',
                    message: `Delete "${activeBoard.title}"?`,
                    onConfirm: () => deleteVisionBoard(activeBoard.id),
                  })
                }
                className="text-xs font-bold text-rose-500 hover:underline"
              >
                Delete Current Board
              </button>
            </div>
          )}
        </div>
      )}

      {/* CUSTOM JOURNAL PAGES */}
      {createTab === 'custom-pages' && (
        <div className="space-y-6 max-w-4xl">
          <form onSubmit={handleCreateCustomPage} className="diary-card p-6 space-y-4">
            <h2 className="font-hand text-3xl font-bold">Design a Reusable Custom Journal Page ✨</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={cpName}
                onChange={(e) => setCpName(e.target.value)}
                placeholder="Page name (e.g., Sunday Reset Sheet)"
                required
                className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
              <select
                value={cpBase}
                onChange={(e) => setCpBase(e.target.value as TemplateId)}
                className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm"
              >
                {TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>{t.icon} Base: {t.name}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={cpHeader}
              onChange={(e) => setCpHeader(e.target.value)}
              placeholder="Pre-filled gentle header note..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
            />
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-[var(--text-muted)]">Paper:</span>
                {PAGE_COLORS.slice(0, 6).map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setCpColor(c.value)}
                    style={{ backgroundColor: c.value }}
                    className={`w-6 h-6 rounded-full border-2 ${cpColor === c.value ? 'border-[var(--accent)]' : 'border-black/15'}`}
                  />
                ))}
              </div>
              <select
                value={cpSticker}
                onChange={(e) => setCpSticker(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] text-xs font-bold"
              >
                {STICKERS.map((s) => (
                  <option key={s.id} value={s.id}>Sticker: {s.label}</option>
                ))}
              </select>
              <select
                value={cpTape}
                onChange={(e) => setCpTape(e.target.value as WashiPatternId)}
                className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] text-xs font-bold"
              >
                {WASHI_PATTERNS.map((w) => (
                  <option key={w.id} value={w.id}>Tape: {w.label}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Save Custom Page
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {customPages.map((cp) => (
              <div
                key={cp.id}
                style={{ backgroundColor: cp.pageColor }}
                className="diary-card p-5 relative space-y-3 text-slate-800"
              >
                {cp.washiTapes[0] && (
                  <WashiTapeStrip pattern={cp.washiTapes[0].pattern} rotation={-4} className="w-24 h-5" />
                )}
                {cp.stickers[0] && (
                  <div className="absolute top-3 right-4">
                    <StickerGraphic stickerId={cp.stickers[0].stickerId} size={36} />
                  </div>
                )}
                <h3 className="font-hand text-3xl font-bold">{cp.name}</h3>
                {cp.headerNote && <p className="text-xs italic text-slate-600">{cp.headerNote}</p>}
                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => handleWriteWithCustomPage(cp.id)}
                    className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <PenLine className="w-3.5 h-3.5" /> Write With This Page
                  </button>
                  <button onClick={() => deleteCustomPage(cp.id)} className="p-1.5 text-rose-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
