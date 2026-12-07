import React, { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { BUILT_IN_THEMES, TEMPLATES } from '../../data/constants';
import { useDiary } from '../../context/DiaryContext';
import type { TemplateId } from '../../types/diary';
import { StickerGraphic } from '../common/Decorations';

const FAV_COLORS = ['#D96B8A', '#9A78C4', '#739879', '#A66E53', '#7C9CC4', '#E07A7A'];

export const OnboardingModal: React.FC = () => {
  const { showOnboarding, preferences, completeOnboarding } = useDiary();

  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState(preferences.userName || '');
  const [favoriteColor, setFavoriteColor] = useState(preferences.favoriteColor || '#D96B8A');
  const [themeId, setThemeId] = useState(preferences.themeId || 'pink-princess');
  const [defaultTemplate, setDefaultTemplate] = useState<TemplateId>(preferences.defaultTemplate || 'pink-scrapbook');
  const [reminderEnabled, setReminderEnabled] = useState(preferences.reminderEnabled);

  if (!showOnboarding) return null;

  const finish = async () => {
    await completeOnboarding({
      displayName: displayName.trim() || 'Bestie',
      favoriteColor,
      themeId,
      defaultTemplate,
      reminderEnabled,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="diary-card max-w-lg w-full p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <StickerGraphic stickerId="blossom" size={32} />
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              Welcome Setup • Step {step} of 3
            </span>
          </div>
          <button
            onClick={finish}
            className="text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-main)]"
          >
            Skip for now
          </button>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-hand text-3xl font-bold">What should we call you? 🌸</h2>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your name or cute nickname..."
              className="w-full px-4 py-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
            />
            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-2">
                Pick a favourite accent colour
              </label>
              <div className="flex gap-2.5">
                {FAV_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setFavoriteColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-9 h-9 rounded-full border-2 flex items-center justify-center text-white transition ${
                      favoriteColor === c ? 'border-[var(--text-main)] scale-110' : 'border-transparent'
                    }`}
                  >
                    {favoriteColor === c && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <h2 className="font-hand text-3xl font-bold">Choose your aesthetic vibe ✨</h2>
            <div className="grid grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
              {BUILT_IN_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeId(t.id)}
                  style={{ backgroundColor: t.light.bgPage, borderColor: themeId === t.id ? t.light.accent : t.light.border }}
                  className="p-3 rounded-xl border-2 text-left transition"
                >
                  <div className="font-bold text-xs" style={{ color: t.light.textMain }}>
                    {t.name}
                  </div>
                  <div className="text-[10px] mt-0.5 line-clamp-1" style={{ color: t.light.textMuted }}>
                    {t.description}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-hand text-3xl font-bold">Journaling Preferences 🎀</h2>
            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1.5">
                Preferred starting page style
              </label>
              <select
                value={defaultTemplate}
                onChange={(e) => setDefaultTemplate(e.target.value as TemplateId)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              >
                {TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.icon} {t.name}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-card-alt)]/60 border border-[var(--border-color)] cursor-pointer">
              <input
                type="checkbox"
                checked={reminderEnabled}
                onChange={(e) => setReminderEnabled(e.target.checked)}
                className="w-4 h-4 accent-[var(--accent)]"
              />
              <span className="text-xs font-semibold">Show a gentle daily check-in reminder on Home</span>
            </label>
          </div>
        )}

        <div className="flex justify-between pt-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="px-4 py-2 rounded-xl border border-[var(--border-color)] text-xs font-bold"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={finish}
              className="px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" /> Enter My Diary
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

