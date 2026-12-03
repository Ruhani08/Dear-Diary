import React, { useState } from 'react';
import { Check, Moon, Palette, Plus, RotateCcw, Sparkles, Sun, Trash2 } from 'lucide-react';
import { BUILT_IN_THEMES, TEMPLATES } from '../data/constants';
import { useDiary } from '../context/DiaryContext';
import type {
  BodyFontId,
  CardStyle,
  HandwrittenFontId,
  SidebarStyle,
  TemplateId,
  ThemePalette,
} from '../types/diary';
import { generateId } from '../utils/dateUtils';
import { StickerGraphic } from '../components/common/Decorations';

export const CustomizationPage: React.FC = () => {
  const {
    preferences,
    updatePreferences,
    allThemes,
    saveCustomTheme,
    deleteCustomTheme,
    showToast,
  } = useDiary();

  // Custom theme builder state
  const [customName, setCustomName] = useState('My Dream Palette');
  const [bgPage, setBgPage] = useState('#FFF2F6');
  const [bgCard, setBgCard] = useState('#FFFFFF');
  const [bgSidebar, setBgSidebar] = useState('#FCEBF1');
  const [accent, setAccent] = useState('#D96B8A');
  const [textMain, setTextMain] = useState('#4A3138');

  const handleCreateCustomTheme = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const newTheme: ThemePalette = {
      id: generateId('theme'),
      name: customName.trim(),
      description: 'Custom theme created by you',
      isCustom: true,
      light: {
        bgPage,
        bgCard,
        bgCardAlt: bgSidebar,
        bgSidebar,
        accent,
        accentHover: accent,
        accentSoft: `${accent}26`,
        secondary: '#8C6B73',
        textMain,
        textMuted: '#8B7379',
        border: `${accent}44`,
        paperLine: `${accent}22`,
      },
      dark: {
        bgPage: '#1D171A',
        bgCard: '#271F23',
        bgCardAlt: '#32272D',
        bgSidebar: '#221A1E',
        accent,
        accentHover: accent,
        accentSoft: `${accent}33`,
        secondary: '#C9A9B0',
        textMain: '#F8EFF2',
        textMuted: '#BEA5AC',
        border: '#47343B',
        paperLine: '#38282E',
      },
    };
    saveCustomTheme(newTheme);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-hand text-4xl font-bold flex items-center gap-2">
            <span>Customization Studio</span>
            <StickerGraphic stickerId="ribbon" size={34} />
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Make your diary feel unmistakably yours. Every change saves automatically.
          </p>
        </div>

        <button
          onClick={() => updatePreferences({ darkMode: !preferences.darkMode })}
          className="px-4 py-2.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] text-sm font-bold flex items-center gap-2 hover:bg-[var(--accent-soft)] transition"
        >
          {preferences.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[var(--accent)]" />}
          <span>{preferences.darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
        </button>
      </div>

      {/* 8 Ready-Made + Custom Themes */}
      <section className="diary-card p-6 space-y-4">
        <h2 className="font-hand text-3xl font-bold flex items-center gap-2">
          <Palette className="w-5 h-5 text-[var(--accent)]" />
          <span>Ready-Made Aesthetic Themes</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {allThemes.map((t) => {
            const p = preferences.darkMode ? t.dark : t.light;
            const active = preferences.themeId === t.id;
            return (
              <div
                key={t.id}
                onClick={() =>
                  updatePreferences({
                    themeId: t.id,
                    customBackgroundColor: '',
                    customPageColor: '',
                  })
                }
                style={{ backgroundColor: p.bgPage, borderColor: active ? p.accent : p.border }}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition hover:-translate-y-0.5 relative ${
                  active ? 'ring-2 ring-[var(--accent-soft)] shadow-md' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex gap-1.5">
                    <span className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: p.bgCard }} />
                    <span className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: p.accent }} />
                    <span className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: p.accentSoft }} />
                  </div>
                  {active && (
                    <span className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs" style={{ backgroundColor: p.accent }}>
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <div className="font-bold text-sm" style={{ color: p.textMain }}>
                  {t.name}
                </div>
                <div className="text-[11px] mt-0.5" style={{ color: p.textMuted }}>
                  {t.description}
                </div>
                {t.isCustom && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteCustomTheme(t.id);
                    }}
                    className="absolute bottom-3 right-3 p-1 rounded-lg bg-white/80 text-rose-500 hover:bg-rose-100"
                    title="Delete custom theme"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Create & Save Your Own Custom Theme */}
      <form onSubmit={handleCreateCustomTheme} className="diary-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-hand text-3xl font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--accent)]" />
            <span>Create Your Own Custom Theme</span>
          </h2>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Save & Apply Theme
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
          <div className="lg:col-span-2">
            <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Theme Name</label>
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
            />
          </div>
          {[
            { label: 'Background', val: bgPage, set: setBgPage },
            { label: 'Card / Page', val: bgCard, set: setBgCard },
            { label: 'Sidebar', val: bgSidebar, set: setBgSidebar },
            { label: 'Accent', val: accent, set: setAccent },
          ].map((c) => (
            <div key={c.label} className="flex items-center justify-between sm:block">
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">{c.label}</label>
              <input
                type="color"
                value={c.val}
                onChange={(e) => c.set(e.target.value)}
                className="w-full h-10 rounded-xl border border-[var(--border-color)] cursor-pointer"
              />
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs">
          <label className="font-bold text-[var(--text-muted)]">Text Color:</label>
          <input type="color" value={textMain} onChange={(e) => setTextMain(e.target.value)} className="w-10 h-8 rounded-lg cursor-pointer" />
        </div>
      </form>

      {/* Typography, Colors & Layout Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fonts & Size */}
        <div className="diary-card p-6 space-y-5">
          <h2 className="font-hand text-3xl font-bold">Typography & Comfort</h2>

          <div>
            <label className="text-xs font-bold text-[var(--text-muted)] block mb-2">Handwritten Heading Style</label>
            <div className="grid grid-cols-2 gap-2">
              {(['Caveat', 'Dancing Script', 'Patrick Hand', 'Homemade Apple'] as HandwrittenFontId[]).map((font) => (
                <button
                  key={font}
                  onClick={() => updatePreferences({ handwrittenFont: font })}
                  style={{ fontFamily: `'${font}', cursive` }}
                  className={`p-3 rounded-xl border text-xl transition ${
                    preferences.handwrittenFont === font
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-color)] hover:bg-[var(--bg-card-alt)]'
                  }`}
                >
                  {font}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[var(--text-muted)] block mb-2">Body Font Family</label>
            <div className="grid grid-cols-2 gap-2">
              {(['Quicksand', 'Nunito', 'Lora', 'Playfair Display'] as BodyFontId[]).map((font) => (
                <button
                  key={font}
                  onClick={() => updatePreferences({ bodyFont: font })}
                  style={{ fontFamily: `'${font}', sans-serif` }}
                  className={`p-2.5 rounded-xl border text-sm font-semibold transition ${
                    preferences.bodyFont === font
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-color)] hover:bg-[var(--bg-card-alt)]'
                  }`}
                >
                  {font}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold mb-1.5">
              <span>Font Size</span>
              <span>{preferences.fontSize}px</span>
            </div>
            <input
              type="range"
              min={13}
              max={19}
              value={preferences.fontSize}
              onChange={(e) => updatePreferences({ fontSize: Number(e.target.value) })}
              className="w-full accent-[var(--accent)]"
            />
          </div>
        </div>

        {/* Appearance, Overrides & Decorations */}
        <div className="diary-card p-6 space-y-5">
          <h2 className="font-hand text-3xl font-bold">Scrapbook Look & Overrides</h2>

          <div>
            <label className="text-xs font-bold text-[var(--text-muted)] block mb-2">Card Appearance</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'scrapbook', label: 'Scrapbook' },
                  { id: 'soft', label: 'Soft Pill' },
                  { id: 'polaroid', label: 'Polaroid' },
                  { id: 'minimal', label: 'Minimal' },
                ] as { id: CardStyle; label: string }[]
              ).map((c) => (
                <button
                  key={c.id}
                  onClick={() => updatePreferences({ cardStyle: c.id })}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                    preferences.cardStyle === c.id
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'border-[var(--border-color)]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[var(--text-muted)] block mb-2">Sidebar Appearance</label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'paper', label: 'Notebook Paper' },
                  { id: 'tinted', label: 'Blush Tinted' },
                  { id: 'glass', label: 'Soft Glass' },
                ] as { id: SidebarStyle; label: string }[]
              ).map((s) => (
                <button
                  key={s.id}
                  onClick={() => updatePreferences({ sidebarStyle: s.id })}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                    preferences.sidebarStyle === s.id
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'border-[var(--border-color)]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Custom Background Override</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={preferences.customBackgroundColor || BUILT_IN_THEMES[0].light.bgPage}
                  onChange={(e) => updatePreferences({ customBackgroundColor: e.target.value })}
                  className="w-10 h-9 rounded-lg border border-[var(--border-color)] cursor-pointer"
                />
                {preferences.customBackgroundColor && (
                  <button
                    onClick={() => updatePreferences({ customBackgroundColor: '' })}
                    className="text-xs text-[var(--accent)] hover:underline flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Custom Page Card Override</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={preferences.customPageColor || BUILT_IN_THEMES[0].light.bgCard}
                  onChange={(e) => updatePreferences({ customPageColor: e.target.value })}
                  className="w-10 h-9 rounded-lg border border-[var(--border-color)] cursor-pointer"
                />
                {preferences.customPageColor && (
                  <button
                    onClick={() => updatePreferences({ customPageColor: '' })}
                    className="text-xs text-[var(--accent)] hover:underline flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-page)]/50 border border-[var(--border-color)] cursor-pointer">
              <span className="text-xs font-bold">Show Sticker & Washi Tape Decorations</span>
              <input
                type="checkbox"
                checked={preferences.showStickers}
                onChange={(e) => updatePreferences({ showStickers: e.target.checked })}
                className="w-4 h-4 accent-[var(--accent)]"
              />
            </label>

            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Default Journal Template</label>
              <select
                value={preferences.defaultTemplate}
                onChange={(e) => {
                  updatePreferences({ defaultTemplate: e.target.value as TemplateId });
                  showToast('Default template updated ✨');
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs font-bold outline-none"
              >
                {TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.icon} {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
