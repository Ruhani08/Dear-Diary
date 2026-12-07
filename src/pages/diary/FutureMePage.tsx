import React, { useRef, useState } from 'react';
import {
  Bell,
  Clock,
  Edit3,
  ImagePlus,
  Lock,
  MailOpen,
  Save,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useDiary } from '../../context/DiaryContext';
import type { FutureLetter, LetterAttachment } from '../../types/diary';
import { formatReadableDate, generateId, getTodayDateStr } from '../../utils/dateUtils';
import { processImageFile } from '../../utils/imageUtils';
import { validateImageFile } from '../../utils/mediaValidation';
import { StickerGraphic, WashiTapeStrip } from '../../components/common/Decorations';

const PRESETS: { id: NonNullable<FutureLetter['durationPreset']>; label: string; months: number }[] = [
  { id: '1m', label: '1 Month', months: 1 },
  { id: '3m', label: '3 Months', months: 3 },
  { id: '6m', label: '6 Months', months: 6 },
  { id: '1y', label: '1 Year', months: 12 },
  { id: '3y', label: '3 Years', months: 36 },
  { id: '5y', label: '5 Years', months: 60 },
];

const ENVELOPE_COLORS = [
  { label: 'Blush', value: '#FADADD' },
  { label: 'Cream', value: '#FAF0E1' },
  { label: 'Lavender', value: '#E8DFF5' },
  { label: 'Sage', value: '#DCE8DE' },
];

function addMonthsToToday(months: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

function daysRemaining(targetDate: string, today: string): number {
  const t1 = new Date(today + 'T12:00:00').getTime();
  const t2 = new Date(targetDate + 'T12:00:00').getTime();
  return Math.max(0, Math.ceil((t2 - t1) / (1000 * 60 * 60 * 24)));
}

export const FutureMePage: React.FC = () => {
  const { letters, saveLetter, deleteLetter, requestConfirm, showToast } = useDiary();

  const todayStr = getTodayDateStr();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [thoughtThen, setThoughtThen] = useState('');
  const [durationPreset, setDurationPreset] = useState<FutureLetter['durationPreset']>('1m');
  const [openDate, setOpenDate] = useState(() => addMonthsToToday(1));
  const [envelopeColor, setEnvelopeColor] = useState('#FADADD');
  const [attachments, setAttachments] = useState<LetterAttachment[]>([]);
  const [openedId, setOpenedId] = useState<string | null>(null);
  const [openingAnimationId, setOpeningAnimationId] = useState<string | null>(null);
  const [lifeNowDraft, setLifeNowDraft] = useState('');

  const fileRef = useRef<HTMLInputElement>(null);

  const readyToOpen = letters.filter((l) => (l.status || 'sealed') === 'sealed' && l.openDate <= todayStr);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setBody('');
    setThoughtThen('');
    setDurationPreset('1m');
    setOpenDate(addMonthsToToday(1));
    setEnvelopeColor('#FADADD');
    setAttachments([]);
  };

  const handleUploadAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      showToast(err, 'error');
      return;
    }
    const dataUrl = await processImageFile(file);
    setAttachments((prev) => [
      ...prev,
      { id: generateId('att'), name: file.name, kind: 'photo', dataUrl },
    ]);
    e.target.value = '';
  };

  const handleSaveLetter = async (targetStatus: 'draft' | 'sealed') => {
    if (!title.trim() || !body.trim()) {
      showToast('Write a title and message for your future self 💌', 'info');
      return;
    }
    if (targetStatus === 'sealed' && openDate <= todayStr) {
      showToast('Pick a future delivery date (tomorrow or later) to seal this letter ✨', 'info');
      return;
    }

    const existing = editingId ? letters.find((l) => l.id === editingId) : undefined;
    const item: FutureLetter = {
      id: existing?.id || generateId('let'),
      title: title.trim(),
      body: body.trim(),
      writtenDate: existing?.writtenDate || todayStr,
      openDate,
      durationPreset,
      status: targetStatus,
      envelopeColor,
      attachments,
      thoughtThen: thoughtThen.trim(),
      lifeNow: existing?.lifeNow || '',
      createdAt: existing?.createdAt || new Date().toISOString(),
    };

    await saveLetter(item);
    resetForm();
    showToast(
      targetStatus === 'draft'
        ? 'Letter saved as draft 📝'
        : `Letter sealed until ${formatReadableDate(openDate)} 💌`
    );
  };

  const handleOpenLetter = async (l: FutureLetter) => {
    if (l.openDate > todayStr) return; // Strict lock enforcement
    setOpeningAnimationId(l.id);
    setTimeout(async () => {
      setOpeningAnimationId(null);
      setOpenedId(l.id);
      setLifeNowDraft(l.lifeNow || '');
      if (l.status !== 'opened') {
        await saveLetter({ ...l, status: 'opened', openedAt: new Date().toISOString() });
      }
    }, 500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Ready to Unlock In-App Notification */}
      {readyToOpen.length > 0 && (
        <div className="diary-card p-4 bg-[var(--accent-soft)]/75 border-[var(--accent)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            <Bell className="w-5 h-5 text-[var(--accent)] animate-bounce" />
            <span>
              You have {readyToOpen.length} Future Me {readyToOpen.length === 1 ? 'letter' : 'letters'} ready to open today! 💌
            </span>
          </div>
          <button
            onClick={() => handleOpenLetter(readyToOpen[0])}
            className="px-4 py-1.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold"
          >
            Open Your Letter
          </button>
        </div>
      )}

      {/* Letter Composer */}
      <div className="diary-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-hand text-3xl font-bold">
            {editingId ? 'Edit Draft Letter' : 'Write a Letter to Future Me 💌'}
          </h2>
          {editingId && (
            <button onClick={resetForm} className="text-xs font-bold text-[var(--text-muted)] hover:underline">
              Cancel Edit
            </button>
          )}
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Custom title (e.g., To Me on Graduation Day...)"
          className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm font-bold outline-none focus:border-[var(--accent)]"
        />

        {/* Preset Durations + Custom Date */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[var(--text-muted)] block">Delivery Date</label>
          <div className="flex flex-wrap gap-1.5 items-center">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setDurationPreset(p.id);
                  setOpenDate(addMonthsToToday(p.months));
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  durationPreset === p.id
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'border-[var(--border-color)] hover:bg-[var(--accent-soft)]'
                }`}
              >
                {p.label}
              </button>
            ))}
            <input
              type="date"
              value={openDate}
              onChange={(e) => {
                setDurationPreset('custom');
                setOpenDate(e.target.value);
              }}
              className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs font-bold outline-none"
            />
          </div>
        </div>

        <textarea
          rows={5}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Pour your heart out to the person you're becoming..."
          className="w-full px-4 py-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none paper-lined leading-8"
        />

        {/* Optional Future Comparison Prompt */}
        <div className="p-3.5 rounded-2xl bg-[var(--bg-card-alt)]/55 border border-[var(--border-color)]">
          <label className="text-xs font-bold text-[var(--accent)] block mb-1">
            Optional: What I think my future will look like when this opens
          </label>
          <input
            type="text"
            value={thoughtThen}
            onChange={(e) => setThoughtThen(e.target.value)}
            placeholder="Write a prediction to compare with real life when you open it..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        {/* Attachments & Envelope Color */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)] text-xs font-bold flex items-center gap-1.5"
            >
              <ImagePlus className="w-4 h-4 text-[var(--accent)]" /> Attach Photo
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleUploadAttachment} className="hidden" />

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-[var(--text-muted)] font-semibold">Envelope:</span>
              {ENVELOPE_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setEnvelopeColor(c.value)}
                  style={{ backgroundColor: c.value }}
                  title={c.label}
                  className={`w-6 h-6 rounded-full border-2 ${
                    envelopeColor === c.value ? 'border-[var(--accent)] scale-110' : 'border-black/15'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleSaveLetter('draft')}
              className="px-4 py-2.5 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-card-alt)] text-xs font-bold flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> Save Draft
            </button>
            <button
              type="button"
              onClick={() => handleSaveLetter('sealed')}
              className="px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" /> Seal &amp; Lock Letter
            </button>
          </div>
        </div>

        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {attachments.map((att) => (
              <div key={att.id} className="relative">
                <img src={att.dataUrl} alt={att.name} className="w-16 h-16 object-cover rounded-xl border" />
                <button
                  type="button"
                  onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Letters Collection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {letters.length === 0 ? (
          <div className="md:col-span-2 diary-card p-8 text-center text-sm text-[var(--text-muted)]">
            Your future self will treasure a sealed letter from today 💌
          </div>
        ) : (
          letters.map((l) => {
            const status = l.status || 'sealed';
            const isDraft = status === 'draft';
            const canUnlock = !isDraft && l.openDate <= todayStr;
            const daysLeft = daysRemaining(l.openDate, todayStr);
            const isOpenedView = openedId === l.id && canUnlock;
            const isAnimating = openingAnimationId === l.id;

            return (
              <div
                key={l.id}
                style={{ backgroundColor: isDraft ? 'var(--bg-card)' : l.envelopeColor || '#FADADD' }}
                className={`diary-card p-5 relative transition-all duration-500 text-slate-800 ${
                  isAnimating ? 'scale-105 rotate-1 shadow-xl' : ''
                }`}
              >
                <WashiTapeStrip pattern="pink-gingham" rotation={-4} className="w-20 h-4 -mt-7 mx-auto mb-2" />

                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/80 text-[var(--accent)]">
                      {isDraft ? (
                        '📝 Draft'
                      ) : canUnlock ? (
                        <>
                          <MailOpen className="w-3 h-3" /> {status === 'opened' ? 'Opened' : 'Ready to Open!'}
                        </>
                      ) : (
                        <>
                          <Lock className="w-3 h-3" /> Sealed • {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left
                        </>
                      )}
                    </span>
                    <h3 className="font-hand text-2xl font-bold mt-1">{l.title}</h3>
                    <p className="text-[11px] text-slate-600">
                      Written {formatReadableDate(l.writtenDate)} • Delivers {formatReadableDate(l.openDate)}
                    </p>
                  </div>

                  <div className="flex gap-1">
                    {isDraft && (
                      <button
                        onClick={() => {
                          setEditingId(l.id);
                          setTitle(l.title);
                          setBody(l.body);
                          setThoughtThen(l.thoughtThen || '');
                          setOpenDate(l.openDate);
                          setEnvelopeColor(l.envelopeColor || '#FADADD');
                          setAttachments(l.attachments || []);
                        }}
                        className="p-1.5 rounded-lg bg-white/70 text-slate-700"
                        title="Edit draft"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() =>
                        requestConfirm({
                          title: 'Delete this letter?',
                          message: 'This cannot be undone. Are you sure you want to remove this letter?',
                          onConfirm: () => deleteLetter(l.id),
                        })
                      }
                      className="p-1.5 rounded-lg bg-white/70 text-rose-500"
                      title="Delete letter"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isDraft ? (
                  <p className="text-xs text-slate-600 line-clamp-2">{l.body}</p>
                ) : !canUnlock ? (
                  <div className="p-4 rounded-2xl bg-white/60 text-center space-y-1.5">
                    <StickerGraphic stickerId="letter" size={42} className="mx-auto" />
                    <div className="text-xs font-bold text-slate-700 flex items-center justify-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Locked until {formatReadableDate(l.openDate)}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Contents stay sealed safely until your delivery day arrives.
                    </p>
                  </div>
                ) : isOpenedView ? (
                  <div className="p-4 rounded-2xl bg-white/90 space-y-3">
                    <p className="text-sm whitespace-pre-line leading-relaxed">{l.body}</p>
                    {(l.attachments?.length || 0) > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {l.attachments!.map((att) => (
                          <img key={att.id} src={att.dataUrl} alt={att.name} className="w-24 h-24 object-cover rounded-xl" />
                        ))}
                      </div>
                    )}

                    {/* Then vs Now Comparison */}
                    {(l.thoughtThen || l.lifeNow !== undefined) && (
                      <div className="pt-3 border-t border-rose-100 space-y-2">
                        <div className="text-xs font-bold text-[var(--accent)] flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" /> Then vs. Now
                        </div>
                        {l.thoughtThen && (
                          <div className="p-2.5 rounded-xl bg-rose-50/70 text-xs">
                            <strong>What I thought my future would look like:</strong> {l.thoughtThen}
                          </div>
                        )}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold text-slate-600 block">
                            What my life looks like now:
                          </label>
                          <textarea
                            rows={2}
                            value={lifeNowDraft}
                            onChange={(e) => setLifeNowDraft(e.target.value)}
                            placeholder="Write what actually happened..."
                            className="w-full p-2 rounded-xl border border-rose-200 text-xs outline-none"
                          />
                          <button
                            onClick={async () => {
                              await saveLetter({ ...l, lifeNow: lifeNowDraft.trim() });
                              showToast('Saved your reflection ✨');
                            }}
                            className="px-3 py-1 rounded-lg bg-[var(--accent)] text-white text-[11px] font-bold"
                          >
                            Save Comparison
                          </button>
                        </div>
                      </div>
                    )}

                    <button
                      onClick={() => setOpenedId(null)}
                      className="text-xs font-bold text-[var(--accent)] hover:underline"
                    >
                      Fold Envelope Back
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => handleOpenLetter(l)}
                    className="w-full py-2.5 rounded-xl bg-white/90 hover:bg-white text-[var(--accent)] text-xs font-bold shadow-xs transition"
                  >
                    {status === 'opened' ? 'Reread Letter 💌' : 'Open Your Letter ✨'}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
