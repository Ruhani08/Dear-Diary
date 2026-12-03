import React, { useRef } from 'react';
import {
  Bell,
  Download,
  FileText,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useDiary } from '../context/DiaryContext';
import { exportJournalToPdf, exportJsonBackup } from '../utils/exportUtils';
import { StickerGraphic } from '../components/common/Decorations';

export const SettingsPage: React.FC = () => {
  const {
    preferences,
    updatePreferences,
    entries,
    moodLogs,
    gratitudes,
    memories,
    habits,
    goals,
    affirmations,
    wins,
    letters,
    scrapbooks,
    recapReflections,
    littleThings,
    littleGoals,
    loadDemoScrapbook,
    clearAllUserData,
    importFullBackup,
    requestConfirm,
    showToast,
  } = useDiary();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportBackup = () => {
    exportJsonBackup({
      preferences,
      data: {
        entries,
        moodLogs,
        gratitudes,
        memories,
        habits,
        goals,
        affirmations,
        wins,
        letters,
        scrapbooks,
        recapReflections,
        littleThings,
        littleGoals,
      },
    });
    showToast('Backup JSON downloaded! Keep it somewhere safe 💌');
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object' || (!parsed.data && !parsed.preferences)) {
        throw new Error('Invalid backup format');
      }
      requestConfirm({
        title: 'Restore from JSON backup?',
        message: 'This will replace your current browser diary data with the contents of this backup file.',
        confirmLabel: 'Restore Backup',
        onConfirm: async () => {
          await importFullBackup(parsed);
        },
      });
    } catch {
      showToast('Could not read backup JSON. Please pick a valid Dear Diary backup file.', 'error');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <div>
        <h1 className="font-hand text-4xl font-bold flex items-center gap-2">
          <span>Settings & Privacy</span>
          <StickerGraphic stickerId="letter" size={32} />
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Personalize your diary profile, export keepsake PDFs, and back up or restore your data.
        </p>
      </div>

      {/* Privacy Banner */}
      <div className="diary-card p-5 bg-[var(--bg-card-alt)]/65 flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent)] shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-bold text-sm text-[var(--text-main)]">100% Private & Local-First</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
            Your journal entries, photographs, moods, and scrapbook pages are stored locally inside your browser&apos;s IndexedDB and LocalStorage. Nothing is uploaded to external servers or sent to external AI services.
          </p>
        </div>
      </div>

      {/* Profile & Diary Identity */}
      <section className="diary-card p-6 space-y-4">
        <h2 className="font-hand text-3xl font-bold flex items-center gap-2">
          <User className="w-5 h-5 text-[var(--accent)]" />
          <span>Diary Profile</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Your Name / Nickname</label>
            <input
              type="text"
              value={preferences.userName}
              onChange={(e) => updatePreferences({ userName: e.target.value })}
              placeholder="Bestie, Maya, Alex..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Diary Title</label>
            <input
              type="text"
              value={preferences.diaryTitle}
              onChange={(e) => updatePreferences({ diaryTitle: e.target.value })}
              placeholder="Dear Diary"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Home Welcome Message</label>
          <input
            type="text"
            value={preferences.welcomeSubtitle}
            onChange={(e) => updatePreferences({ welcomeSubtitle: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
      </section>

      {/* Gentle Daily Reminders */}
      <section className="diary-card p-6 space-y-4">
        <h2 className="font-hand text-3xl font-bold flex items-center gap-2">
          <Bell className="w-5 h-5 text-[var(--accent)]" />
          <span>Gentle In-App Journaling Reminder</span>
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={preferences.reminderEnabled}
              onChange={(e) => updatePreferences({ reminderEnabled: e.target.checked })}
              className="w-4 h-4 accent-[var(--accent)]"
            />
            <span className="text-sm font-semibold">Show gentle reminder banner on Home page when today&apos;s page is blank</span>
          </label>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--text-muted)]">Preferred time:</span>
            <input
              type="time"
              value={preferences.reminderTime}
              onChange={(e) => updatePreferences({ reminderTime: e.target.value })}
              className="px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs font-bold"
            />
          </div>
        </div>
      </section>

      {/* Exports & Backup */}
      <section className="diary-card p-6 space-y-4">
        <h2 className="font-hand text-3xl font-bold">Exports, Backup & Restore</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => {
              if (entries.length === 0) {
                showToast('Write at least one diary entry before exporting PDF 🌸', 'info');
                return;
              }
              exportJournalToPdf(entries, preferences.diaryTitle, preferences.userName);
              showToast('Exported complete journal PDF 📖');
            }}
            className="p-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 hover:bg-[var(--accent-soft)] text-left transition"
          >
            <FileText className="w-5 h-5 text-[var(--accent)] mb-2" />
            <div className="font-bold text-sm">Export Journal as PDF</div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              Download all {entries.length} entries in a formatted keepsake PDF book.
            </div>
          </button>

          <button
            onClick={handleExportBackup}
            className="p-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 hover:bg-[var(--accent-soft)] text-left transition"
          >
            <Download className="w-5 h-5 text-[var(--accent)] mb-2" />
            <div className="font-bold text-sm">Backup Data (JSON)</div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              Save a complete offline copy of entries, photos, moods & preferences.
            </div>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 hover:bg-[var(--accent-soft)] text-left transition"
          >
            <Upload className="w-5 h-5 text-[var(--accent)] mb-2" />
            <div className="font-bold text-sm">Restore from JSON</div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              Import a previously saved Dear Diary backup file.
            </div>
          </button>
          <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={handleImportBackup} className="hidden" />
        </div>
      </section>

      {/* Demo Mode & Danger Zone */}
      <section className="diary-card p-6 space-y-4">
        <h2 className="font-hand text-3xl font-bold">Sample Scrapbook & Data Reset</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={loadDemoScrapbook}
            className="px-4 py-2.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white text-xs font-bold flex items-center gap-2 transition"
          >
            <Sparkles className="w-4 h-4" /> Load Optional Sample Scrapbook
          </button>

          <button
            onClick={() =>
              requestConfirm({
                title: 'Clear all diary data?',
                message:
                  'This will permanently erase all entries, mood logs, memories, habits, goals, and scrapbook pages from this browser. Export a JSON backup first if you want to keep a copy!',
                confirmLabel: 'Yes, Clear Everything',
                onConfirm: clearAllUserData,
              })
            }
            className="px-4 py-2.5 rounded-xl border border-rose-300 text-rose-600 hover:bg-rose-50 text-xs font-bold flex items-center gap-2 transition"
          >
            <Trash2 className="w-4 h-4" /> Clear All Data
          </button>
        </div>
      </section>
    </div>
  );
};
