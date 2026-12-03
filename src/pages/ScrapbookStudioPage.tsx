import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  Frame,
  ImagePlus,
  Plus,
  RotateCw,
  Save,
  Sparkles,
  Sticker,
  Trash2,
  Type,
} from 'lucide-react';
import { PAGE_COLORS, STICKERS, WASHI_PATTERNS } from '../data/constants';
import { useDiary } from '../context/DiaryContext';
import type { ScrapbookElement, ScrapbookPage, WashiPatternId } from '../types/diary';
import { generateId } from '../utils/dateUtils';
import { exportScrapbookPageToPng } from '../utils/exportUtils';
import { processImageFile } from '../utils/imageUtils';
import { StickerGraphic, WashiTapeStrip } from '../components/common/Decorations';

function createBlankScrapbook(): ScrapbookPage {
  const now = new Date().toISOString();
  return {
    id: generateId('scrap'),
    title: 'Untitled Scrapbook Page',
    backgroundColor: '#FFF4F7',
    pattern: 'dots',
    elements: [],
    createdAt: now,
    updatedAt: now,
  };
}

export const ScrapbookStudioPage: React.FC = () => {
  const { scrapbooks, saveScrapbook, deleteScrapbook, requestConfirm, showToast } = useDiary();

  const [page, setPage] = useState<ScrapbookPage>(() => scrapbooks[0] || createBlankScrapbook());
  const [selectedElId, setSelectedElId] = useState<string | null>(null);
  const [activeToolTab, setActiveToolTab] = useState<'stickers' | 'tape' | 'bg' | 'saved'>('stickers');

  const canvasRef = useRef<HTMLDivElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const dragInfoRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const selectedEl = page.elements.find((e) => e.id === selectedElId) || null;
  const maxZ = page.elements.reduce((m, e) => Math.max(m, e.zIndex), 1);

  const updateElement = (id: string, patch: Partial<ScrapbookElement>) => {
    setPage((prev) => ({
      ...prev,
      elements: prev.elements.map((el) => (el.id === id ? { ...el, ...patch } : el)),
    }));
  };

  const addElement = (el: ScrapbookElement) => {
    setPage((prev) => ({ ...prev, elements: [...prev.elements, el] }));
    setSelectedElId(el.id);
  };

  const handleAddText = () => {
    addElement({
      id: generateId('el'),
      type: 'text',
      x: 160 + (page.elements.length % 5) * 20,
      y: 120 + (page.elements.length % 5) * 20,
      width: 240,
      height: 84,
      rotation: -2,
      zIndex: maxZ + 1,
      text: 'double-click or edit text ♡',
      fontFamily: 'hand',
      fontSize: 26,
      textColor: '#5B3E45',
      bgColor: '#FFFDF8',
    });
  };

  const handleAddSticker = (stickerId: string) => {
    addElement({
      id: generateId('el'),
      type: 'sticker',
      x: 200 + (page.elements.length % 6) * 24,
      y: 140 + (page.elements.length % 4) * 24,
      width: 84,
      height: 84,
      rotation: ((page.elements.length % 5) - 2) * 6,
      zIndex: maxZ + 1,
      stickerId,
    });
  };

  const handleAddTape = (tapePattern: WashiPatternId) => {
    addElement({
      id: generateId('el'),
      type: 'tape',
      x: 180 + (page.elements.length % 4) * 30,
      y: 80 + (page.elements.length % 5) * 25,
      width: 150,
      height: 34,
      rotation: -8,
      zIndex: maxZ + 1,
      tapePattern,
    });
  };

  const handleAddFrame = () => {
    addElement({
      id: generateId('el'),
      type: 'frame',
      x: 210,
      y: 130,
      width: 220,
      height: 220,
      rotation: 2,
      zIndex: maxZ + 1,
      frameStyle: 'lace',
    });
  };

  const handleAddPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await processImageFile(file, 900);
      addElement({
        id: generateId('el'),
        type: 'photo',
        x: 180,
        y: 110,
        width: 210,
        height: 235,
        rotation: -3,
        zIndex: maxZ + 1,
        imageDataUrl: dataUrl,
        caption: 'sweet memory ✨',
      });
    } catch {
      showToast('Please select a valid image.', 'error');
    }
    e.target.value = '';
  };

  const handlePointerDownEl = (e: React.PointerEvent, el: ScrapbookElement) => {
    e.stopPropagation();
    setSelectedElId(el.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragInfoRef.current = {
      id: el.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: el.x,
      origY: el.y,
    };
  };

  const handlePointerMoveEl = (e: React.PointerEvent) => {
    if (!dragInfoRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = 900 / rect.width;
    const scaleY = 620 / rect.height;
    const dx = (e.clientX - dragInfoRef.current.startX) * scaleX;
    const dy = (e.clientY - dragInfoRef.current.startY) * scaleY;
    updateElement(dragInfoRef.current.id, {
      x: Math.round(dragInfoRef.current.origX + dx),
      y: Math.round(dragInfoRef.current.origY + dy),
    });
  };

  const handlePointerUpEl = () => {
    dragInfoRef.current = null;
  };

  const handleSavePage = async () => {
    const updated: ScrapbookPage = {
      ...page,
      title: page.title.trim() || 'Untitled Scrapbook Page',
      updatedAt: new Date().toISOString(),
    };
    await saveScrapbook(updated);
    setPage(updated);
    showToast('Scrapbook design saved! 🎀');
  };

  const handleDownloadPng = async () => {
    await exportScrapbookPageToPng(page);
    showToast('Downloaded scrapbook PNG 📸');
  };

  const patternClass =
    page.pattern === 'dots'
      ? 'paper-dotted'
      : page.pattern === 'grid'
      ? 'paper-grid'
      : page.pattern === 'lined'
      ? 'paper-lined'
      : page.pattern === 'gingham'
      ? 'paper-gingham'
      : '';

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-hand text-4xl font-bold flex items-center gap-2">
            <span>My Creative Scrapbook Studio</span>
            <StickerGraphic stickerId="bow" size={34} />
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Drag, layer, rotate, and design your own keepsake pages—save or download as PNG anytime!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={page.title}
            onChange={(e) => setPage((p) => ({ ...p, title: e.target.value }))}
            className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-sm font-bold outline-none focus:border-[var(--accent)]"
            placeholder="Page title..."
          />
          <button
            onClick={() => {
              setPage(createBlankScrapbook());
              setSelectedElId(null);
            }}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-[var(--accent-soft)] text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> New Blank
          </button>
          <button
            onClick={handleSavePage}
            className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Save className="w-4 h-4" /> Save Page
          </button>
          <button
            onClick={handleDownloadPng}
            className="px-3.5 py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Download className="w-4 h-4" /> PNG
          </button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Toolbox */}
        <div className="xl:col-span-3 space-y-4">
          {/* Quick Add Elements */}
          <div className="diary-card p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Add Elements</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleAddText}
                className="p-2.5 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)] text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <Type className="w-4 h-4 text-[var(--accent)]" /> Text Box
              </button>
              <button
                onClick={() => photoInputRef.current?.click()}
                className="p-2.5 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)] text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <ImagePlus className="w-4 h-4 text-[var(--accent)]" /> Photo
              </button>
              <input ref={photoInputRef} type="file" accept="image/*" onChange={handleAddPhoto} className="hidden" />
              <button
                onClick={handleAddFrame}
                className="p-2.5 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)] text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <Frame className="w-4 h-4 text-[var(--accent)]" /> Dashed Frame
              </button>
              <button
                onClick={() => handleAddSticker('sparkle')}
                className="p-2.5 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)] text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <Sparkles className="w-4 h-4 text-[var(--accent)]" /> Doodle
              </button>
            </div>
          </div>

          {/* Tool Palette Tabs */}
          <div className="diary-card p-4 space-y-3">
            <div className="grid grid-cols-4 gap-1 bg-[var(--bg-page)]/60 p-1 rounded-xl text-[11px] font-bold">
              {[
                { id: 'stickers' as const, label: 'Stickers' },
                { id: 'tape' as const, label: 'Tape' },
                { id: 'bg' as const, label: 'Paper' },
                { id: 'saved' as const, label: `Saved (${scrapbooks.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveToolTab(t.id)}
                  className={`py-1.5 rounded-lg transition ${
                    activeToolTab === t.id ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeToolTab === 'stickers' && (
              <div className="grid grid-cols-4 gap-2 max-h-64 overflow-y-auto p-1">
                {STICKERS.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => handleAddSticker(st.id)}
                    title={st.label}
                    className="p-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)] flex items-center justify-center transition"
                  >
                    <StickerGraphic stickerId={st.id} size={34} />
                  </button>
                ))}
              </div>
            )}

            {activeToolTab === 'tape' && (
              <div className="space-y-2">
                {WASHI_PATTERNS.map((wp) => (
                  <button
                    key={wp.id}
                    onClick={() => handleAddTape(wp.id)}
                    className="w-full p-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)] flex items-center gap-2.5 text-xs font-semibold transition"
                  >
                    <span className={`w-12 h-4 rounded-xs washi-${wp.id}`} />
                    <span>{wp.label}</span>
                  </button>
                ))}
              </div>
            )}

            {activeToolTab === 'bg' && (
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-bold mb-1.5">Background Color</div>
                  <div className="flex flex-wrap gap-2">
                    {PAGE_COLORS.map((c) => (
                      <button
                        key={c.value}
                        onClick={() => setPage((p) => ({ ...p, backgroundColor: c.value }))}
                        style={{ backgroundColor: c.value }}
                        title={c.label}
                        className={`w-7 h-7 rounded-full border-2 ${
                          page.backgroundColor === c.value ? 'border-[var(--accent)] scale-110' : 'border-black/15'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold mb-1.5">Paper Texture</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['plain', 'dots', 'grid', 'lined', 'gingham'] as const).map((pat) => (
                      <button
                        key={pat}
                        onClick={() => setPage((p) => ({ ...p, pattern: pat }))}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold capitalize ${
                          page.pattern === pat
                            ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                            : 'border-[var(--border-color)]'
                        }`}
                      >
                        {pat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeToolTab === 'saved' && (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {scrapbooks.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] text-center py-4">
                    No saved scrapbook pages yet. Click &ldquo;Save Page&rdquo; to keep this design!
                  </p>
                ) : (
                  scrapbooks.map((sb) => (
                    <div
                      key={sb.id}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                        sb.id === page.id ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50' : 'border-[var(--border-color)]'
                      }`}
                    >
                      <button
                        onClick={() => {
                          setPage(sb);
                          setSelectedElId(null);
                        }}
                        className="text-left flex-1 min-w-0"
                      >
                        <div className="text-xs font-bold truncate">{sb.title}</div>
                        <div className="text-[10px] text-[var(--text-muted)]">{sb.elements.length} elements</div>
                      </button>
                      <button
                        onClick={() =>
                          requestConfirm({
                            title: 'Delete scrapbook page?',
                            message: `Remove "${sb.title}"?`,
                            onConfirm: () => deleteScrapbook(sb.id),
                          })
                        }
                        className="p-1 text-[var(--text-muted)] hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Selected Element Inspector */}
          {selectedEl && (
            <div className="diary-card p-4 space-y-3 border-[var(--accent)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] flex items-center gap-1">
                  <Sticker className="w-3.5 h-3.5" /> Edit {selectedEl.type}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() =>
                      addElement({
                        ...selectedEl,
                        id: generateId('el'),
                        x: selectedEl.x + 18,
                        y: selectedEl.y + 18,
                        zIndex: maxZ + 1,
                      })
                    }
                    className="p-1 rounded-lg hover:bg-[var(--accent-soft)]"
                    title="Duplicate"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setPage((p) => ({ ...p, elements: p.elements.filter((el) => el.id !== selectedEl.id) }));
                      setSelectedElId(null);
                    }}
                    className="p-1 rounded-lg hover:bg-rose-100 text-rose-500"
                    title="Remove element"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {selectedEl.type === 'text' && (
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    value={selectedEl.text || ''}
                    onChange={(e) => updateElement(selectedEl.id, { text: e.target.value })}
                    className="w-full p-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={selectedEl.fontFamily || 'hand'}
                      onChange={(e) => updateElement(selectedEl.id, { fontFamily: e.target.value as ScrapbookElement['fontFamily'] })}
                      className="px-2 py-1 rounded-lg border border-[var(--border-color)] text-xs"
                    >
                      <option value="hand">Handwritten</option>
                      <option value="script">Script</option>
                      <option value="serif">Editorial</option>
                      <option value="body">Clean Body</option>
                    </select>
                    <input
                      type="number"
                      min={12}
                      max={54}
                      value={selectedEl.fontSize || 22}
                      onChange={(e) => updateElement(selectedEl.id, { fontSize: Number(e.target.value) })}
                      className="px-2 py-1 rounded-lg border border-[var(--border-color)] text-xs"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <label>Text Color</label>
                    <input
                      type="color"
                      value={selectedEl.textColor || '#4A3138'}
                      onChange={(e) => updateElement(selectedEl.id, { textColor: e.target.value })}
                    />
                    <label>Card Bg</label>
                    <input
                      type="color"
                      value={selectedEl.bgColor && selectedEl.bgColor !== 'transparent' ? selectedEl.bgColor : '#FFFDF8'}
                      onChange={(e) => updateElement(selectedEl.id, { bgColor: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {selectedEl.type === 'photo' && (
                <div>
                  <label className="text-[11px] font-bold block mb-1">Polaroid Caption</label>
                  <input
                    type="text"
                    value={selectedEl.caption || ''}
                    onChange={(e) => updateElement(selectedEl.id, { caption: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] text-xs"
                  />
                </div>
              )}

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span>Width ({selectedEl.width}px)</span>
                  <input
                    type="range"
                    min={40}
                    max={480}
                    value={selectedEl.width}
                    onChange={(e) => updateElement(selectedEl.id, { width: Number(e.target.value) })}
                  />
                </div>
                <div className="flex justify-between">
                  <span>Height ({selectedEl.height}px)</span>
                  <input
                    type="range"
                    min={24}
                    max={480}
                    value={selectedEl.height}
                    onChange={(e) => updateElement(selectedEl.id, { height: Number(e.target.value) })}
                  />
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1">
                    <RotateCw className="w-3 h-3" /> Rotate ({selectedEl.rotation}°)
                  </span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={selectedEl.rotation}
                    onChange={(e) => updateElement(selectedEl.id, { rotation: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => updateElement(selectedEl.id, { zIndex: selectedEl.zIndex + 1 })}
                  className="flex-1 py-1.5 rounded-lg border border-[var(--border-color)] text-[11px] font-bold flex items-center justify-center gap-1"
                >
                  <ArrowUp className="w-3 h-3" /> Bring Forward
                </button>
                <button
                  onClick={() => updateElement(selectedEl.id, { zIndex: Math.max(1, selectedEl.zIndex - 1) })}
                  className="flex-1 py-1.5 rounded-lg border border-[var(--border-color)] text-[11px] font-bold flex items-center justify-center gap-1"
                >
                  <ArrowDown className="w-3 h-3" /> Send Back
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Interactive Canvas Area */}
        <div className="xl:col-span-9">
          <div className="diary-card p-3 sm:p-5 overflow-x-auto">
            <div
              ref={canvasRef}
              onClick={() => setSelectedElId(null)}
              style={{
                backgroundColor: page.backgroundColor,
                aspectRatio: '900 / 620',
              }}
              className={`relative w-full min-w-[600px] rounded-2xl border-2 border-dashed border-[var(--border-color)] overflow-hidden shadow-inner select-none ${patternClass}`}
            >
              {page.elements.length === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-6">
                  <StickerGraphic stickerId="bow" size={56} />
                  <p className="font-hand text-3xl text-slate-600 mt-2">
                    Your blank scrapbook canvas!
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Add text boxes, Polaroid photos, stickers, frames, or washi tape from the left panel and drag them anywhere.
                  </p>
                </div>
              )}

              {[...page.elements]
                .sort((a, b) => a.zIndex - b.zIndex)
                .map((el) => {
                  const isSel = el.id === selectedElId;
                  return (
                    <div
                      key={el.id}
                      onPointerDown={(e) => handlePointerDownEl(e, el)}
                      onPointerMove={handlePointerMoveEl}
                      onPointerUp={handlePointerUpEl}
                      style={{
                        left: `${(el.x / 900) * 100}%`,
                        top: `${(el.y / 620) * 100}%`,
                        width: `${(el.width / 900) * 100}%`,
                        height: `${(el.height / 620) * 100}%`,
                        transform: `rotate(${el.rotation}deg)`,
                        zIndex: el.zIndex,
                      }}
                      className={`absolute cursor-move touch-none transition-shadow ${
                        isSel ? 'ring-2 ring-[var(--accent)] ring-offset-2' : ''
                      }`}
                    >
                      {el.type === 'text' && (
                        <div
                          style={{
                            backgroundColor: el.bgColor || '#FFFDF8',
                            color: el.textColor || '#4A3138',
                            fontSize: `${el.fontSize || 22}px`,
                          }}
                          className={`w-full h-full p-3 rounded-xl shadow-sm flex items-center justify-center text-center whitespace-pre-line leading-tight ${
                            el.fontFamily === 'script'
                              ? 'font-script'
                              : el.fontFamily === 'hand'
                              ? 'font-hand'
                              : el.fontFamily === 'serif'
                              ? 'font-editorial'
                              : ''
                          }`}
                        >
                          {el.text}
                        </div>
                      )}

                      {el.type === 'photo' && el.imageDataUrl && (
                        <div className="w-full h-full bg-white p-2 pb-6 rounded-lg shadow-md flex flex-col">
                          <img
                            src={el.imageDataUrl}
                            alt={el.caption || 'Scrapbook photo'}
                            className="w-full flex-1 object-cover rounded-sm pointer-events-none"
                          />
                          {el.caption && (
                            <div className="font-hand text-base text-center text-slate-700 truncate pt-1">
                              {el.caption}
                            </div>
                          )}
                        </div>
                      )}

                      {el.type === 'sticker' && el.stickerId && (
                        <div className="w-full h-full flex items-center justify-center">
                          <StickerGraphic stickerId={el.stickerId} size={Math.min(el.width, el.height)} />
                        </div>
                      )}

                      {el.type === 'tape' && el.tapePattern && (
                        <WashiTapeStrip pattern={el.tapePattern} rotation={0} className="w-full h-full" />
                      )}

                      {el.type === 'frame' && (
                        <div className="w-full h-full border-4 border-dashed border-[var(--accent)] rounded-2xl bg-white/20" />
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
