import React, { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Download,
  FileText,
  KeyRound,
  LogIn,
  LogOut,
  Palette,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useDiary } from '../../context/DiaryContext';
import { formatReadableDate } from '../../utils/dateUtils';
import { exportJournalToPdf, exportJsonBackup } from '../../utils/exportUtils';
import { processImageFile } from '../../utils/imageUtils';
import { CustomizationPage } from '../CustomizationPage';

type ProfileTab = 'profile' | 'personalize' | 'backup';

export const ProfileSettingsPage: React.FC = () => {
  const {
    supabaseReady,
    authUser,
    authProfile,
    offlineMode,
    exitOfflineMode,
    updateUserPassword,
    signOutUser,
    deleteOwnAccount,
    preferences,
    updatePreferences,
    entries,
    voiceEntries,
    brainDumps,
    moodLogs,
    gratitudes,
    memories,
    memoryAlbums,
    soundtracks,
    habits,
    goals,
    dreamItems,
    affirmations,
    wins,
    letters,
    openWhenLetters,
    timeCapsules,
    dayPictures,
    monthlyChapters,
    scrapbooks,
    visionBoards,
    customPages,
    recapReflections,
    littleThings,
    littleGoals,
    loadDemoScrapbook,
    clearAllUserData,
    importFullBackup,
    requestConfirm,
    showToast,
  } = useDiary();

  const [tab, setTab] = useState<ProfileTab>('profile');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMsg, setPassMsg] = useState('');

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  const displayName = authProfile?.displayName || preferences.userName || 'Bestie';
  const avatarUrl = authProfile?.avatarUrl || preferences.avatarUrl;

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await processImageFile(file, 400);
      updatePreferences({ avatarUrl: dataUrl });
      showToast('Profile picture updated 📸');
    } catch {
      showToast('Could not upload image.', 'error');
    }
    e.target.value = '';
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg('');
    if (newPassword.length < 6) {
      setPassMsg('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPass) {
      setPassMsg('Passwords do not match.');
      return;
    }
    const { error } = await updateUserPassword(newPassword);
    if (error) {
      setPassMsg(error);
    } else {
      setNewPassword('');
      setConfirmPass('');
      showToast('Password updated successfully 🔐');
    }
  };

  const handleExportJson = () => {
    exportJsonBackup({
      preferences,
      data: {
        entries,
        voiceEntries,
        brainDumps,
        moodLogs,
        gratitudes,
        memories,
        memoryAlbums,
        soundtracks,
        habits,
        goals,
        dreamItems,
        affirmations,
        wins,
        letters,
        openWhenLetters,
        timeCapsules,
        dayPictures,
        monthlyChapters,
        scrapbooks,
        visionBoards,
        customPages,
        recapReflections,
        littleThings,
        littleGoals,
      },
    });
    showToast('Complete JSON backup downloaded 💌');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object' || (!parsed.data && !parsed.preferences)) {
        throw new Error('Invalid backup');
      }
      requestConfirm({
        title: 'Restore from JSON backup?',
        message: 'Choose whether to merge or replace—this restore will load all saved entries, memories, voice notes, and scrapbook designs from the file.',
        confirmLabel: 'Restore Backup',
        onConfirm: async () => {
          await importFullBackup(parsed, 'replace');
        },
      });
    } catch {
      showToast('Invalid JSON backup file.', 'error');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-hand text-4xl font-bold">Profile &amp; Settings</h1>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'profile' as ProfileTab, label: 'Profile & Account', icon: User },
            { id: 'personalize' as ProfileTab, label: 'Themes & Style', icon: Palette },
            { id: 'backup' as ProfileTab, label: 'Backup & Exports', icon: Download },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition ${
                  tab === t.id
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

      {/* PROFILE & ACCOUNT TAB */}
      {tab === 'profile' && (
        <div className="space-y-6">
          {/* Identity Card */}
          <div className="diary-card p-6 flex flex-col sm:flex-row items-center gap-5">
            <div className="relative">
              {avatarUrl ? (
                <img src={avatarUrl} alt={displayName} className="w-24 h-24 rounded-full object-cover border-2 border-[var(--accent)]" />
              ) : (
                <div className="w-24 h-24 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center font-hand text-4xl font-bold border-2 border-[var(--border-color)]">
                  {displayName.slice(0, 1).toUpperCase()}
                </div>
              )}
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="absolute bottom-0 right-0 p-2 rounded-full bg-[var(--accent)] text-white shadow hover:scale-105 transition"
                title="Upload profile picture"
              >
                <Camera className="w-4 h-4" />
              </button>
              <input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </div>

            <div className="flex-1 text-center sm:text-left space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="font-hand text-3xl font-bold">{displayName}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--accent-soft)] text-[var(--accent)]">
                  {authUser ? 'Cloud Synced' : 'Saved on This Device'}
                </span>
              </div>
              {authUser?.email && <p className="text-sm text-[var(--text-muted)]">{authUser.email}</p>}
              {authUser?.created_at && (
                <p className="text-xs text-[var(--text-muted)]">
                  Diary opened since {formatReadableDate(authUser.created_at.slice(0, 10))}
                </p>
              )}
            </div>

            {authUser ? (
              <button
                onClick={signOutUser}
                className="px-4 py-2.5 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-card-alt)] text-xs font-bold flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" /> Log Out
              </button>
            ) : (
              supabaseReady &&
              offlineMode && (
                <button
                  onClick={exitOfflineMode}
                  className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold flex items-center gap-2"
                >
                  <LogIn className="w-4 h-4" /> Sign In / Sync Account
                </button>
              )
            )}
          </div>

          {/* Personalization Basics */}
          <div className="diary-card p-6 space-y-4">
            <h3 className="font-hand text-2xl font-bold">Diary Identity &amp; Reminders</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Display Name</label>
                <input
                  type="text"
                  value={preferences.userName}
                  onChange={(e) => updatePreferences({ userName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Diary Title</label>
                <input
                  type="text"
                  value={preferences.diaryTitle}
                  onChange={(e) => updatePreferences({ diaryTitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Welcome Subtitle</label>
              <input
                type="text"
                value={preferences.welcomeSubtitle}
                onChange={(e) => updatePreferences({ welcomeSubtitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
            </div>
          </div>

          {/* Change Password (when authenticated) */}
          {authUser && (
            <form onSubmit={handleChangePassword} className="diary-card p-6 space-y-3">
              <h3 className="font-hand text-2xl font-bold flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[var(--accent)]" /> Change Password
              </h3>
              {passMsg && <p className="text-xs text-rose-500">{passMsg}</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 6 chars)"
                  className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
                />
                <input
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Confirm new password"
                  className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white text-xs font-bold transition"
              >
                Update Password
              </button>
            </form>
          )}

          {/* Privacy & Account Danger Zone */}
          <div className="diary-card p-6 space-y-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" />
              <div className="text-xs text-[var(--text-muted)] leading-relaxed">
                <strong>Private by Design:</strong> Your diary entries, voice notes, photos, and scrapbooks belong strictly to your own account or stay privately on your own device.
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={loadDemoScrapbook}
                className="px-4 py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" /> Load Sample Scrapbook
              </button>

              <button
                onClick={() =>
                  requestConfirm({
                    title: 'Clear device data?',
                    message: 'This clears all diary entries saved on this device. Export a JSON backup first if needed.',
                    confirmLabel: 'Clear Device Data',
                    onConfirm: clearAllUserData,
                  })
                }
                className="px-4 py-2 rounded-xl border border-rose-300 text-rose-600 text-xs font-bold flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear Device Data
              </button>

              {authUser && (
                <button
                  onClick={() =>
                    requestConfirm({
                      title: 'Permanently delete your account?',
                      message:
                        'This permanently deletes your account and all saved diary entries, memories, voice notes, and scrapbooks. This cannot be undone.',
                      confirmLabel: 'Delete My Account',
                      onConfirm: async () => {
                        const { error } = await deleteOwnAccount();
                        if (error) showToast(error, 'error');
                      },
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Account
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* THEMES & STYLE TAB */}
      {tab === 'personalize' && <CustomizationPage />}

      {/* BACKUP & EXPORTS TAB */}
      {tab === 'backup' && (
        <div className="space-y-6">
          <div className="diary-card p-6 space-y-4">
            <h2 className="font-hand text-3xl font-bold">What Your Backup Includes</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Your JSON backup exports all user-owned collections into one portable file so you never lose a memory:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 text-xs">
              {[
                { label: 'Journal Entries', count: entries.length },
                { label: 'Voice Notes', count: voiceEntries.length },
                { label: 'Memories & Albums', count: memories.length + memoryAlbums.length },
                { label: 'Time Capsules', count: timeCapsules.length },
                { label: 'Future & Open When', count: letters.length + openWhenLetters.length },
                { label: 'Soundtrack Songs', count: soundtracks.length },
                { label: 'Dreams, Habits & Goals', count: dreamItems.length + habits.length + goals.length },
                { label: 'Scrapbooks & Visions', count: scrapbooks.length + visionBoards.length },
              ].map((item) => (
                <div key={item.label} className="p-3 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)] flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  <div>
                    <div className="font-bold">{item.count}</div>
                    <div className="text-[10px] text-[var(--text-muted)]">{item.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={handleExportJson}
              className="diary-card diary-card-hover p-5 text-left"
            >
              <Download className="w-6 h-6 text-[var(--accent)] mb-2" />
              <div className="font-bold text-sm">Export Full JSON Backup</div>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Includes entries, voice clips, photos, scrapbooks, vision boards &amp; theme settings.
              </p>
            </button>

            <button
              onClick={() => backupInputRef.current?.click()}
              className="diary-card diary-card-hover p-5 text-left"
            >
              <Upload className="w-6 h-6 text-[var(--accent)] mb-2" />
              <div className="font-bold text-sm">Restore JSON Backup</div>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Import a previously exported Dear Diary JSON file back into your account.
              </p>
            </button>
            <input ref={backupInputRef} type="file" accept=".json,application/json" onChange={handleImportJson} className="hidden" />

            <button
              onClick={() => {
                if (entries.length === 0) {
                  showToast('Write at least one diary entry first 🌸', 'info');
                  return;
                }
                exportJournalToPdf(entries, preferences.diaryTitle, preferences.userName);
                showToast('Exported complete journal PDF 📖');
              }}
              className="diary-card diary-card-hover p-5 text-left"
            >
              <FileText className="w-6 h-6 text-[var(--accent)] mb-2" />
              <div className="font-bold text-sm">Export Complete Journal PDF</div>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Generate a printable PDF book of all {entries.length} written entries.
              </p>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

