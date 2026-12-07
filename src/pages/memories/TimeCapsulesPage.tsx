import React, { useRef, useState } from 'react';
import {
  Bell,
  Clock,
  Edit3,
  Film,
  Hourglass,
  ImagePlus,
  Lock,
  PackageOpen,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { STICKERS } from '../../data/constants';
import { useDiary } from '../../context/DiaryContext';
import type { CapsuleAttachment, TimeCapsule } from '../../types/diary';
import { formatReadableDate, generateId, getTodayDateStr } from '../../utils/dateUtils';
import { processImageFile } from '../../utils/imageUtils';
import { readFileAsDataUrl, validateImageFile, validateVideoFile } from '../../utils/mediaValidation';
import { StickerGraphic } from '../../components/common/Decorations';
import { VoiceClipPlayer, VoiceRecorder } from '../../components/common/VoiceRecorder';

const COVER_COLORS = ['#FCEBF0', '#FAF0E1', '#E8DFF5', '#DCE8DE', '#EAF2FB'];

function daysUntil(target: string, today: string): number {
  const a = new Date(today + 'T12:00:00').getTime();
  const b = new Date(target + 'T12:00:00').getTime();
  return Math.max(0, Math.ceil((b - a) / (1000 * 60 * 60 * 24)));
}

export const TimeCapsulesPage: React.FC = () => {
  const { timeCapsules, saveTimeCapsule, deleteTimeCapsule, requestConfirm, showToast } = useDiary();

  const todayStr = getTodayDateStr();
  const [filter, setFilter] = useState<'all' | 'draft' | 'sealed' | 'opened'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [prediction, setPrediction] = useState('');
  const [unlockDate, setUnlockDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 6);
    return d.toISOString().slice(0, 10);
  });
  const [coverColor, setCoverColor] = useState(COVER_COLORS[0]);
  const [coverSticker, setCoverSticker] = useState('bow');
  const [attachments, setAttachments] = useState<CapsuleAttachment[]>([]);
  const [textNoteInput, setTextNoteInput] = useState('');
  const [textNoteKind, setTextNoteKind] = useState<'letter' | 'goal' | 'prediction'>('letter');

  const [openedId, setOpenedId] = useState<string | null>(null);
  const [reflectionInput, setReflectionInput] = useState('');

  const photoRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);

  const readyCapsules = timeCapsules.filter((c) => c.status === 'sealed' && c.unlockDate <= todayStr);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setPrediction('');
    setCoverColor(COVER_COLORS[0]);
    setCoverSticker('bow');
    setAttachments([]);
    setTextNoteInput('');
  };

  const handleAddPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      { id: generateId('ca'), name: file.name, kind: 'photo', dataUrl },
    ]);
    e.target.value = '';
  };

  const handleAddVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateVideoFile(file);
    if (err) {
      showToast(err, 'error');
      return;
    }
    const dataUrl = await readFileAsDataUrl(file);
    setAttachments((prev) => [
      ...prev,
      { id: generateId('ca'), name: file.name, kind: 'video', dataUrl },
    ]);
    e.target.value = '';
  };

  const handleAddTextAttachment = () => {
    if (!textNoteInput.trim()) return;
    setAttachments((prev) => [
      ...prev,
      {
        id: generateId('ca'),
        name: textNoteKind === 'goal' ? 'Goal' : textNoteKind === 'prediction' ? 'Prediction' : 'Note',
        kind: textNoteKind,
        textContent: textNoteInput.trim(),
      },
    ]);
    setTextNoteInput('');
  };

  const handleSaveCapsule = async (status: 'draft' | 'sealed') => {
    if (!title.trim()) {
      showToast('Give your Time Capsule a title ⏳', 'info');
      return;
    }
    if (status === 'sealed' && unlockDate <= todayStr) {
      showToast('Choose a future opening date (tomorrow or later) to seal this capsule.', 'info');
      return;
    }

    const existing = editingId ? timeCapsules.find((c) => c.id === editingId) : undefined;
    const now = new Date().toISOString();
    await saveTimeCapsule({
      id: existing?.id || generateId('cap'),
      title: title.trim(),
      description: description.trim(),
      creationDate: existing?.creationDate || todayStr,
      unlockDate,
      coverColor,
      coverSticker,
      status,
      prediction: prediction.trim(),
      attachments,
      reflectionAfterOpening: existing?.reflectionAfterOpening || '',
      openedAt: existing?.openedAt,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    });
    resetForm();
    showToast(
      status === 'draft'
        ? 'Time Capsule saved as draft 📝'
        : `Time Capsule sealed until ${formatReadableDate(unlockDate)} ⏳`
    );
  };

  const handleOpenCapsule = async (c: TimeCapsule) => {
    if (c.unlockDate > todayStr) return; // Backend & frontend unlock check
    setOpenedId(c.id);
    setReflectionInput(c.reflectionAfterOpening || '');
    if (c.status !== 'opened') {
      await saveTimeCapsule({
        ...c,
        status: 'opened',
        openedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  };

  const visibleCapsules = timeCapsules.filter((c) => (filter === 'all' ? true : c.status === filter));

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Unlock Notification */}
      {readyCapsules.length > 0 && (
        <div className="diary-card p-4 bg-[var(--accent-soft)]/75 border-[var(--accent)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            <Bell className="w-5 h-5 text-[var(--accent)] animate-bounce" />
            <span>
              {readyCapsules.length} Time {readyCapsules.length === 1 ? 'Capsule is' : 'Capsules are'} ready to be opened today! 🎉
            </span>
          </div>
          <button
            onClick={() => handleOpenCapsule(readyCapsules[0])}
            className="px-4 py-1.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold"
          >
            Open Capsule
          </button>
        </div>
      )}

      {/* Create Time Capsule Form */}
      <div className="diary-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-hand text-3xl font-bold">
              {editingId ? 'Edit Draft Time Capsule' : 'Create a Digital Time Capsule ⏳'}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Gather photos, voice notes, short videos, letters, goals, and predictions—lock them away for future you.
            </p>
          </div>
          {editingId && (
            <button onClick={resetForm} className="text-xs font-bold text-[var(--text-muted)]">
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Capsule title (e.g., Spring Semester 2026)"
            className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm font-bold outline-none"
          />
          <div>
            <input
              type="date"
              value={unlockDate}
              onChange={(e) => setUnlockDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs font-bold outline-none"
            />
          </div>
        </div>

        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe what life feels like right now..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
        />

        <input
          type="text"
          value={prediction}
          onChange={(e) => setPrediction(e.target.value)}
          placeholder="Personal prediction for when this capsule opens..."
          className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
        />

        {/* Multi-Attachment Builder */}
        <div className="p-4 rounded-2xl bg-[var(--bg-card-alt)]/50 border border-[var(--border-color)] space-y-3">
          <div className="text-xs font-bold text-[var(--accent)]">Add Capsule Contents</div>
          <div className="flex flex-wrap gap-2 items-center">
            <button
              type="button"
              onClick={() => photoRef.current?.click()}
              className="px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-xs font-bold flex items-center gap-1.5"
            >
              <ImagePlus className="w-3.5 h-3.5 text-[var(--accent)]" /> Photo / Screenshot
            </button>
            <input ref={photoRef} type="file" accept="image/*" onChange={handleAddPhoto} className="hidden" />

            <button
              type="button"
              onClick={() => videoRef.current?.click()}
              className="px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-xs font-bold flex items-center gap-1.5"
            >
              <Film className="w-3.5 h-3.5 text-[var(--accent)]" /> Short Video (≤15MB)
            </button>
            <input ref={videoRef} type="file" accept="video/mp4,video/webm" onChange={handleAddVideo} className="hidden" />

            <VoiceRecorder
              compact
              onRecorded={(dataUrl, dur) => {
                setAttachments((prev) => [
                  ...prev,
                  { id: generateId('ca'), name: `Voice note (${dur}s)`, kind: 'audio', dataUrl },
                ]);
                showToast('Voice recording added to capsule 🎙️');
              }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={textNoteKind}
              onChange={(e) => setTextNoteKind(e.target.value as 'letter' | 'goal' | 'prediction')}
              className="px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-xs font-bold"
            >
              <option value="letter">Letter / Message</option>
              <option value="goal">Goal</option>
              <option value="prediction">Prediction</option>
            </select>
            <input
              type="text"
              value={textNoteInput}
              onChange={(e) => setTextNoteInput(e.target.value)}
              placeholder="Write a message, goal, or prediction to tuck inside..."
              className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-xs outline-none"
            />
            <button
              type="button"
              onClick={handleAddTextAttachment}
              className="px-3.5 py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold"
            >
              Add Note
            </button>
          </div>

          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {attachments.map((att) => (
                <span
                  key={att.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] text-xs font-semibold"
                >
                  <span>{att.kind === 'photo' ? '📸' : att.kind === 'video' ? '🎬' : att.kind === 'audio' ? '🎙️' : '📝'}</span>
                  <span className="max-w-[140px] truncate">{att.textContent || att.name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachments((p) => p.filter((x) => x.id !== att.id))}
                    className="text-rose-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Cover Customization & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-[var(--text-muted)]">Cover:</span>
            {COVER_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCoverColor(c)}
                style={{ backgroundColor: c }}
                className={`w-6 h-6 rounded-full border-2 ${coverColor === c ? 'border-[var(--accent)] scale-110' : 'border-black/15'}`}
              />
            ))}
            <select
              value={coverSticker}
              onChange={(e) => setCoverSticker(e.target.value)}
              className="px-2.5 py-1 rounded-xl border border-[var(--border-color)] text-xs font-bold"
            >
              {STICKERS.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleSaveCapsule('draft')}
              className="px-4 py-2.5 rounded-xl border border-[var(--border-color)] text-xs font-bold flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> Save Draft
            </button>
            <button
              type="button"
              onClick={() => handleSaveCapsule('sealed')}
              className="px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Hourglass className="w-3.5 h-3.5" /> Seal Time Capsule
            </button>
          </div>
        </div>
      </div>

      {/* Capsule Collection Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-hand text-3xl font-bold">Capsule Collection ({timeCapsules.length})</h2>
        <div className="flex gap-1.5">
          {(['all', 'draft', 'sealed', 'opened'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                filter === f ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-card)] border border-[var(--border-color)]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Capsule Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visibleCapsules.length === 0 ? (
          <div className="md:col-span-2 diary-card p-8 text-center text-sm text-[var(--text-muted)]">
            No time capsules in this filter yet ✨
          </div>
        ) : (
          visibleCapsules.map((c) => {
            const isDraft = c.status === 'draft';
            const canOpen = !isDraft && c.unlockDate <= todayStr;
            const daysLeft = daysUntil(c.unlockDate, todayStr);
            const showContents = openedId === c.id && canOpen;

            return (
              <div
                key={c.id}
                style={{ backgroundColor: c.coverColor }}
                className="diary-card p-5 text-slate-800 space-y-3 relative"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <StickerGraphic stickerId={c.coverSticker} size={38} />
                    <div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/80 text-[var(--accent)]">
                        {isDraft ? (
                          'Draft'
                        ) : canOpen ? (
                          <>
                            <PackageOpen className="w-3 h-3" /> {c.status === 'opened' ? 'Opened' : 'Ready to Open!'}
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3" /> Sealed • {daysLeft}d left
                          </>
                        )}
                      </span>
                      <h3 className="font-hand text-2xl font-bold mt-0.5">{c.title}</h3>
                      <p className="text-[11px] text-slate-600">
                        Created {formatReadableDate(c.creationDate)} • Unlocks {formatReadableDate(c.unlockDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-1">
                    {isDraft && (
                      <button
                        onClick={() => {
                          setEditingId(c.id);
                          setTitle(c.title);
                          setDescription(c.description);
                          setPrediction(c.prediction);
                          setUnlockDate(c.unlockDate);
                          setCoverColor(c.coverColor);
                          setCoverSticker(c.coverSticker);
                          setAttachments(c.attachments);
                        }}
                        className="p-1.5 rounded-lg bg-white/80 text-slate-700"
                        title="Edit draft"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() =>
                        requestConfirm({
                          title: 'Delete time capsule?',
                          message: `Delete "${c.title}" permanently?`,
                          onConfirm: () => deleteTimeCapsule(c.id),
                        })
                      }
                      className="p-1.5 rounded-lg bg-white/80 text-rose-500"
                      title="Delete capsule"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {!isDraft && !canOpen ? (
                  <div className="p-4 rounded-2xl bg-white/65 text-center space-y-1">
                    <div className="text-xs font-bold flex items-center justify-center gap-1 text-slate-700">
                      <Clock className="w-3.5 h-3.5" /> Locked until {formatReadableDate(c.unlockDate)}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {c.attachments.length} sealed {c.attachments.length === 1 ? 'item' : 'items'} tucked inside safely.
                    </p>
                  </div>
                ) : isDraft ? (
                  <p className="text-xs text-slate-600">{c.description || `${c.attachments.length} items attached`}</p>
                ) : showContents ? (
                  <div className="p-4 rounded-2xl bg-white/95 space-y-3">
                    {c.description && <p className="text-sm leading-relaxed">{c.description}</p>}
                    {c.prediction && (
                      <div className="p-2.5 rounded-xl bg-rose-50 text-xs">
                        <strong>Past Prediction:</strong> {c.prediction}
                      </div>
                    )}
                    {c.attachments.map((att) => (
                      <div key={att.id} className="space-y-1">
                        {att.kind === 'photo' && att.dataUrl && (
                          <img src={att.dataUrl} alt={att.name} className="w-full max-h-56 object-cover rounded-xl" />
                        )}
                        {att.kind === 'video' && att.dataUrl && (
                          <video controls src={att.dataUrl} className="w-full max-h-56 rounded-xl" />
                        )}
                        {att.kind === 'audio' && att.dataUrl && (
                          <VoiceClipPlayer audioUrl={att.dataUrl} durationSec={0} />
                        )}
                        {att.textContent && (
                          <div className="p-2.5 rounded-xl bg-amber-50/70 text-xs">
                            <strong className="uppercase text-[10px]">{att.kind}:</strong> {att.textContent}
                          </div>
                        )}
                      </div>
                    ))}

                    <div className="pt-2 border-t border-rose-100 space-y-1.5">
                      <label className="text-[11px] font-bold text-[var(--accent)] flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Reflect on your past expectations:
                      </label>
                      <textarea
                        rows={2}
                        value={reflectionInput}
                        onChange={(e) => setReflectionInput(e.target.value)}
                        placeholder="How does it feel opening this now?"
                        className="w-full p-2 rounded-xl border border-rose-200 text-xs outline-none"
                      />
                      <div className="flex justify-between items-center">
                        <button
                          onClick={async () => {
                            await saveTimeCapsule({ ...c, reflectionAfterOpening: reflectionInput.trim() });
                            showToast('Reflection saved ✨');
                          }}
                          className="px-3 py-1 rounded-lg bg-[var(--accent)] text-white text-[11px] font-bold"
                        >
                          Save Reflection
                        </button>
                        <button
                          onClick={() => setOpenedId(null)}
                          className="text-xs font-bold text-slate-500 hover:underline"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => handleOpenCapsule(c)}
                    className="w-full py-2.5 rounded-xl bg-white/90 hover:bg-white text-[var(--accent)] text-xs font-bold"
                  >
                    {c.status === 'opened' ? 'View Capsule Contents' : 'Open Time Capsule ✨'}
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
