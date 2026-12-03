import React, { useRef, useState } from 'react';
import { Heart, ImagePlus, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { useDiary } from '../context/DiaryContext';
import { formatReadableDate, generateId, getTodayDateStr } from '../utils/dateUtils';
import { processImageFile } from '../utils/imageUtils';
import { StickerGraphic, WashiTapeStrip } from '../components/common/Decorations';

export const GratitudePage: React.FC = () => {
  const { gratitudes, saveGratitude, deleteGratitude, requestConfirm, showToast, preferences } = useDiary();

  const [date, setDate] = useState(getTodayDateStr());
  const [thing1, setThing1] = useState('');
  const [thing2, setThing2] = useState('');
  const [thing3, setThing3] = useState('');
  const [someoneSpecial, setSomeoneSpecial] = useState('');
  const [somethingBeautiful, setSomethingBeautiful] = useState('');
  const [selfAppreciation, setSelfAppreciation] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);

  const fileRef = useRef<HTMLInputElement>(null);

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await processImageFile(file);
      setPhotoDataUrl(url);
    } catch {
      showToast('Please choose a valid image file.', 'error');
    }
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!thing1.trim() && !thing2.trim() && !thing3.trim() && !someoneSpecial.trim() && !somethingBeautiful.trim() && !selfAppreciation.trim()) {
      showToast('Write at least one gentle thing you appreciate today 🌸', 'info');
      return;
    }

    await saveGratitude({
      id: generateId('grat'),
      date,
      threeThings: [thing1.trim(), thing2.trim(), thing3.trim()],
      someoneSpecial: someoneSpecial.trim(),
      somethingBeautiful: somethingBeautiful.trim(),
      selfAppreciation: selfAppreciation.trim(),
      photoDataUrl,
      createdAt: new Date().toISOString(),
    });

    setThing1('');
    setThing2('');
    setThing3('');
    setSomeoneSpecial('');
    setSomethingBeautiful('');
    setSelfAppreciation('');
    setPhotoDataUrl(undefined);
    showToast('Saved to your Gratitude Gallery 🌷');
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-hand text-4xl font-bold flex items-center gap-2">
            <span>Gratitude Journal</span>
            <StickerGraphic stickerId="blossom" size={34} />
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            A soft place to notice little blessings, kind people, and quiet moments of beauty.
          </p>
        </div>
      </div>

      {/* Gratitude Form */}
      <form onSubmit={handleSubmit} className="diary-card p-6 relative overflow-hidden space-y-5">
        {preferences.showStickers && (
          <WashiTapeStrip pattern="cream-floral" rotation={-4} className="absolute -top-2 right-10" />
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-hand text-3xl font-bold text-[var(--text-main)]">
            Today&apos;s Gratitude Page
          </h2>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-xs font-bold outline-none"
          />
        </div>

        {/* Three Things */}
        <div className="p-4 rounded-2xl bg-[var(--bg-card-alt)]/55 border border-[var(--border-color)] space-y-2.5">
          <label className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Three things I am grateful for today
          </label>
          {[
            { val: thing1, set: setThing1, num: '1.' },
            { val: thing2, set: setThing2, num: '2.' },
            { val: thing3, set: setThing3, num: '3.' },
          ].map((item, idx) => (
            <div key={idx} className="flex items-center gap-2.5">
              <span className="font-hand text-xl font-bold text-[var(--accent)] w-5">{item.num}</span>
              <input
                type="text"
                value={item.val}
                onChange={(e) => item.set(e.target.value)}
                placeholder="Something warm, cozy, or comforting..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)]/40">
            <label className="text-xs font-bold text-[var(--accent)] block mb-1.5">
              Someone who made my day better
            </label>
            <textarea
              rows={3}
              value={someoneSpecial}
              onChange={(e) => setSomeoneSpecial(e.target.value)}
              placeholder="A friend, family member, stranger, or pet..."
              className="w-full bg-transparent text-sm outline-none resize-none"
            />
          </div>

          <div className="p-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)]/40">
            <label className="text-xs font-bold text-[var(--accent)] block mb-1.5">
              Something beautiful I noticed
            </label>
            <textarea
              rows={3}
              value={somethingBeautiful}
              onChange={(e) => setSomethingBeautiful(e.target.value)}
              placeholder="Sunlight, flowers, a lyric, a smile..."
              className="w-full bg-transparent text-sm outline-none resize-none"
            />
          </div>

          <div className="p-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)]/40">
            <label className="text-xs font-bold text-[var(--accent)] block mb-1.5">
              Something I appreciate about myself
            </label>
            <textarea
              rows={3}
              value={selfAppreciation}
              onChange={(e) => setSelfAppreciation(e.target.value)}
              placeholder="Your patience, kindness, effort, or resilience..."
              className="w-full bg-transparent text-sm outline-none resize-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--accent-soft)] text-xs font-bold flex items-center gap-1.5 transition"
            >
              <ImagePlus className="w-4 h-4 text-[var(--accent)]" />
              <span>Attach Photo (optional)</span>
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
            {photoDataUrl && (
              <div className="relative inline-block">
                <img src={photoDataUrl} alt="Gratitude preview" className="w-12 h-12 rounded-lg object-cover border" />
                <button
                  type="button"
                  onClick={() => setPhotoDataUrl(undefined)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold flex items-center gap-2 shadow-sm transition"
          >
            <Plus className="w-4 h-4" /> Save Gratitude Entry
          </button>
        </div>
      </form>

      {/* Visual Gratitude Gallery */}
      <section className="space-y-3">
        <h2 className="font-hand text-3xl font-bold flex items-center gap-2">
          <span>Gratitude Gallery</span>
          <Heart className="w-5 h-5 text-[var(--accent)] fill-current" />
        </h2>

        {gratitudes.length === 0 ? (
          <div className="diary-card p-10 text-center border-dashed">
            <StickerGraphic stickerId="daisy" size={44} className="mx-auto mb-2" />
            <p className="text-sm text-[var(--text-muted)]">
              Your gratitude keepsakes will bloom here as a visual gallery of warmth 🌸
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {gratitudes.map((g, idx) => (
              <div
                key={g.id}
                style={{ transform: `rotate(${idx % 2 === 0 ? '-0.5deg' : '0.5deg'})` }}
                className="diary-card p-5 relative flex flex-col justify-between group"
              >
                {preferences.showStickers && (
                  <WashiTapeStrip
                    pattern={idx % 2 === 0 ? 'blush-dots' : 'sage-stripes'}
                    rotation={idx % 2 === 0 ? -3 : 3}
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-24 h-5"
                  />
                )}

                <div className="pt-2 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--accent)]">{formatReadableDate(g.date)}</span>
                    <button
                      onClick={() =>
                        requestConfirm({
                          title: 'Delete gratitude card?',
                          message: 'This gratitude entry will be permanently removed.',
                          onConfirm: () => deleteGratitude(g.id),
                        })
                      }
                      className="opacity-0 group-hover:opacity-100 p-1 text-rose-500 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {g.photoDataUrl && (
                    <img
                      src={g.photoDataUrl}
                      alt="Gratitude moment"
                      className="w-full h-40 object-cover rounded-xl border border-[var(--border-color)]"
                    />
                  )}

                  {g.threeThings.some(Boolean) && (
                    <ul className="space-y-1 text-sm">
                      {g.threeThings.filter(Boolean).map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[var(--accent)]">✿</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {g.someoneSpecial && (
                    <div className="text-xs bg-[var(--bg-card-alt)]/60 p-2.5 rounded-xl">
                      <strong className="text-[var(--secondary)]">Kind soul:</strong> {g.someoneSpecial}
                    </div>
                  )}
                  {g.somethingBeautiful && (
                    <div className="text-xs bg-[var(--bg-page)]/80 p-2.5 rounded-xl">
                      <strong className="text-[var(--secondary)]">Noticed:</strong> {g.somethingBeautiful}
                    </div>
                  )}
                  {g.selfAppreciation && (
                    <div className="text-xs bg-[var(--accent-soft)]/50 p-2.5 rounded-xl">
                      <strong className="text-[var(--accent)]">Self-love:</strong> {g.selfAppreciation}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
