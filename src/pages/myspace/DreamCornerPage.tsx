import React, { useMemo, useRef, useState } from 'react';
import { Check, ImagePlus, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { DREAM_SECTIONS } from '../../data/constants';
import { useDiary } from '../../context/DiaryContext';
import type { DreamSectionId } from '../../types/diary';
import { generateId } from '../../utils/dateUtils';
import { processImageFile } from '../../utils/imageUtils';
import { validateImageFile } from '../../utils/mediaValidation';

export const DreamCornerPage: React.FC = () => {
  const { dreamItems, saveDreamItem, deleteDreamItem, requestConfirm, showToast } = useDiary();

  const [activeSection, setActiveSection] = useState<DreamSectionId>('places');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const fileRef = useRef<HTMLInputElement>(null);

  const sectionMeta = DREAM_SECTIONS.find((s) => s.id === activeSection) || DREAM_SECTIONS[0];
  const sectionItems = useMemo(
    () => dreamItems.filter((d) => d.section === activeSection),
    [dreamItems, activeSection]
  );

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      showToast(err, 'error');
      return;
    }
    setImageUrl(await processImageFile(file, 800));
    e.target.value = '';
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await saveDreamItem({
      id: generateId('drm'),
      section: activeSection,
      title: title.trim(),
      note: note.trim(),
      imageUrl,
      completed: false,
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    setNote('');
    setImageUrl(undefined);
    showToast(`Added to ${sectionMeta.label} ✨`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-hand text-3xl font-bold flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[var(--accent)]" />
          <span>My Dream Corner</span>
        </h2>
        <p className="text-xs text-[var(--text-muted)]">
          Collect places, lifestyle wishes, career dreams, and bucket list experiences at your own gentle pace.
        </p>
      </div>

      {/* 8 Dream Section Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {DREAM_SECTIONS.map((s) => {
          const count = dreamItems.filter((d) => d.section === s.id).length;
          const active = activeSection === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`p-3 rounded-2xl border text-left transition ${
                active
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-sm'
                  : 'bg-[var(--bg-card)] border-[var(--border-color)] hover:bg-[var(--accent-soft)]/60'
              }`}
            >
              <div className="flex items-center justify-between text-base">
                <span>{s.emoji}</span>
                <span className={`text-[11px] font-bold ${active ? 'text-white/90' : 'text-[var(--text-muted)]'}`}>
                  {count}
                </span>
              </div>
              <div className="text-xs font-bold mt-1 leading-tight">{s.label}</div>
            </button>
          );
        })}
      </div>

      {/* Add Dream Card */}
      <form onSubmit={handleAdd} className="diary-card p-5 space-y-3">
        <div className="font-hand text-2xl font-bold">
          {sectionMeta.emoji} {sectionMeta.label}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={sectionMeta.prompt}
            required
            className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Why it calls to me (optional)..."
            className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs font-bold flex items-center gap-1.5"
            >
              <ImagePlus className="w-4 h-4 text-[var(--accent)]" /> {imageUrl ? 'Photo Added' : 'Add Inspiration Photo'}
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            {imageUrl && (
              <button type="button" onClick={() => setImageUrl(undefined)} className="text-rose-500">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Dream
          </button>
        </div>
      </form>

      {/* Section Dream Cards */}
      {sectionItems.length === 0 ? (
        <div className="diary-card p-8 text-center text-sm text-[var(--text-muted)] border-dashed">
          No wishes in <strong>{sectionMeta.label}</strong> yet—add your first daydream above ✨
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sectionItems.map((item) => (
            <div key={item.id} className="diary-card p-4 space-y-2.5 flex flex-col justify-between">
              <div>
                {item.imageUrl && (
                  <img src={item.imageUrl} alt={item.title} className="w-full h-36 object-cover rounded-xl mb-2.5" />
                )}
                <div className="flex items-start justify-between gap-2">
                  <button
                    onClick={() => saveDreamItem({ ...item, completed: !item.completed })}
                    className="flex items-start gap-2.5 text-left flex-1"
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                        item.completed ? 'bg-[var(--accent)] border-[var(--accent)] text-white' : 'border-[var(--secondary)]'
                      }`}
                    >
                      {item.completed && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span className={`font-bold text-sm ${item.completed ? 'line-through text-[var(--text-muted)]' : ''}`}>
                      {item.title}
                    </span>
                  </button>

                  <button
                    onClick={() =>
                      requestConfirm({
                        title: 'Remove this dream?',
                        message: `Remove "${item.title}" from ${sectionMeta.label}?`,
                        onConfirm: () => deleteDreamItem(item.id),
                      })
                    }
                    className="p-1 text-[var(--text-muted)] hover:text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {item.note && <p className="text-xs text-[var(--text-muted)] mt-1.5 pl-7">{item.note}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
