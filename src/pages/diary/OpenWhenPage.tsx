import React, { useRef, useState } from 'react';
import { Edit3, ImagePlus, Mail, MailOpen, Save, Sparkles, Trash2, X } from 'lucide-react';
import { OPEN_WHEN_TEMPLATES } from '../../data/constants';
import { useDiary } from '../../context/DiaryContext';
import type { OpenWhenLetter } from '../../types/diary';
import { formatReadableDate, generateId } from '../../utils/dateUtils';
import { processImageFile } from '../../utils/imageUtils';
import { validateImageFile } from '../../utils/mediaValidation';

const ENVELOPE_STYLES: Record<OpenWhenLetter['envelopeStyle'], string> = {
  blush: '#FADADD',
  cream: '#FAF0E1',
  lavender: '#E8DFF5',
  sage: '#DCE8DE',
  vintage: '#EFE2CE',
};

export const OpenWhenPage: React.FC = () => {
  const { openWhenLetters, saveOpenWhenLetter, deleteOpenWhenLetter, requestConfirm, showToast } = useDiary();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [conditionPrompt, setConditionPrompt] = useState('');
  const [body, setBody] = useState('');
  const [envelopeStyle, setEnvelopeStyle] = useState<OpenWhenLetter['envelopeStyle']>('blush');
  const [openDate, setOpenDate] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [readingId, setReadingId] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setConditionPrompt('');
    setBody('');
    setEnvelopeStyle('blush');
    setOpenDate('');
    setPhotoUrl(undefined);
  };

  const applyTemplate = (tpl: (typeof OPEN_WHEN_TEMPLATES)[number]) => {
    setTitle(tpl.title);
    setConditionPrompt(tpl.conditionPrompt);
    setBody(tpl.starterBody);
    setEnvelopeStyle(tpl.envelopeStyle);
  };

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      showToast(err, 'error');
      return;
    }
    setPhotoUrl(await processImageFile(file));
    e.target.value = '';
  };

  const handleSave = async (status: OpenWhenLetter['status']) => {
    if (!title.trim() || !body.trim()) {
      showToast('Add a title and letter message first 💌', 'info');
      return;
    }
    const existing = editingId ? openWhenLetters.find((l) => l.id === editingId) : undefined;
    const now = new Date().toISOString();
    await saveOpenWhenLetter({
      id: existing?.id || generateId('ow'),
      title: title.trim(),
      conditionPrompt: conditionPrompt.trim() || 'Whenever your heart needs this',
      body: body.trim(),
      photoUrl,
      envelopeStyle,
      openDate: openDate || undefined,
      status,
      openedAt: existing?.openedAt,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    });
    resetForm();
    showToast(status === 'draft' ? 'Saved Open When draft 📝' : 'Open When envelope tucked away 💌');
  };

  const handleOpenEnvelope = async (l: OpenWhenLetter) => {
    setReadingId(readingId === l.id ? null : l.id);
    if (l.status !== 'opened') {
      await saveOpenWhenLetter({
        ...l,
        status: 'opened',
        openedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Ready-made Templates Strip */}
      <div className="diary-card p-5 space-y-3">
        <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> Start with an &ldquo;Open When...&rdquo; Template or Write Custom
        </div>
        <div className="flex flex-wrap gap-2">
          {OPEN_WHEN_TEMPLATES.map((tpl) => (
            <button
              key={tpl.title}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className="px-3 py-1.5 rounded-full bg-[var(--bg-card-alt)] hover:bg-[var(--accent-soft)] border border-[var(--border-color)] text-xs font-semibold transition"
            >
              {tpl.title}
            </button>
          ))}
        </div>
      </div>

      {/* Composer */}
      <div className="diary-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-hand text-3xl font-bold">
            {editingId ? 'Edit Open When Letter' : 'Create an Open When... Envelope'}
          </h2>
          {editingId && (
            <button onClick={resetForm} className="text-xs font-bold text-[var(--text-muted)]">
              Cancel
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Open when..."
            className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm font-bold outline-none"
          />
          <input
            type="text"
            value={conditionPrompt}
            onChange={(e) => setConditionPrompt(e.target.value)}
            placeholder="Opening condition (e.g., When it rains & I miss home)"
            className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
          />
        </div>

        <textarea
          rows={5}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write comforting words for that exact moment..."
          className="w-full px-4 py-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none paper-lined leading-8"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs font-bold flex items-center gap-1.5"
            >
              <ImagePlus className="w-4 h-4 text-[var(--accent)]" /> {photoUrl ? 'Change Photo' : 'Optional Photo'}
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
            {photoUrl && (
              <button type="button" onClick={() => setPhotoUrl(undefined)} className="text-xs text-rose-500">
                <X className="w-4 h-4 inline" />
              </button>
            )}

            <div className="flex items-center gap-1.5">
              {(Object.keys(ENVELOPE_STYLES) as OpenWhenLetter['envelopeStyle'][]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setEnvelopeStyle(st)}
                  style={{ backgroundColor: ENVELOPE_STYLES[st] }}
                  title={st}
                  className={`w-6 h-6 rounded-full border-2 ${
                    envelopeStyle === st ? 'border-[var(--accent)] scale-110' : 'border-black/15'
                  }`}
                />
              ))}
            </div>

            <input
              type="date"
              value={openDate}
              onChange={(e) => setOpenDate(e.target.value)}
              title="Optional target date"
              className="px-2.5 py-1.5 rounded-xl border border-[var(--border-color)] text-xs"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleSave('draft')}
              className="px-4 py-2 rounded-xl border border-[var(--border-color)] text-xs font-bold flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> Save Draft
            </button>
            <button
              type="button"
              onClick={() => handleSave('sealed')}
              className="px-5 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" /> Seal Envelope
            </button>
          </div>
        </div>
      </div>

      {/* Saved Open When Collection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {openWhenLetters.map((l) => {
          const isReading = readingId === l.id;
          return (
            <div
              key={l.id}
              style={{ backgroundColor: ENVELOPE_STYLES[l.envelopeStyle] }}
              className="diary-card p-5 text-slate-800 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/80 text-[var(--accent)]">
                    {l.status === 'draft' ? 'Draft' : l.status === 'opened' ? 'Opened • Reopen Anytime' : 'Sealed Envelope'}
                  </span>
                  <h3 className="font-hand text-2xl font-bold mt-1">{l.title}</h3>
                  <p className="text-xs text-slate-600">{l.conditionPrompt}</p>
                  {l.openDate && (
                    <p className="text-[11px] text-slate-500">Suggested date: {formatReadableDate(l.openDate)}</p>
                  )}
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setEditingId(l.id);
                      setTitle(l.title);
                      setConditionPrompt(l.conditionPrompt);
                      setBody(l.body);
                      setEnvelopeStyle(l.envelopeStyle);
                      setOpenDate(l.openDate || '');
                      setPhotoUrl(l.photoUrl);
                    }}
                    className="p-1.5 rounded-lg bg-white/70 text-slate-700"
                    title="Edit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      requestConfirm({
                        title: 'Delete Open When letter?',
                        message: `Remove "${l.title}"?`,
                        onConfirm: () => deleteOpenWhenLetter(l.id),
                      })
                    }
                    className="p-1.5 rounded-lg bg-white/70 text-rose-500"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {isReading ? (
                <div className="p-4 rounded-2xl bg-white/90 space-y-3">
                  {l.photoUrl && (
                    <img src={l.photoUrl} alt={l.title} className="w-full max-h-48 object-cover rounded-xl" />
                  )}
                  <p className="text-sm whitespace-pre-line leading-relaxed">{l.body}</p>
                  <button
                    onClick={() => setReadingId(null)}
                    className="text-xs font-bold text-[var(--accent)] hover:underline"
                  >
                    Close Letter
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleOpenEnvelope(l)}
                  className="w-full py-2.5 rounded-xl bg-white/90 hover:bg-white text-[var(--accent)] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <MailOpen className="w-3.5 h-3.5" />
                  <span>{l.status === 'opened' ? 'Reopen Letter' : 'Open When Ready'}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
