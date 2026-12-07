import React, { useState } from 'react';
import {
  BookOpen,
  Cloud,
  Edit3,
  FileText,
  HeartHandshake,
  Mail,
  MailOpen,
  Mic,
  Plus,
  Trash2,
} from 'lucide-react';
import { MOOD_MAP, MOODS } from '../../data/constants';
import { useDiary } from '../../context/DiaryContext';
import type { DiaryTab, MoodId, VoiceDiaryEntry } from '../../types/diary';
import { formatReadableDate, generateId, getTodayDateStr } from '../../utils/dateUtils';
import { DailyJournalPage } from '../DailyJournalPage';
import { GratitudePage } from '../GratitudePage';
import { FutureMePage } from '../diary/FutureMePage';
import { OpenWhenPage } from '../diary/OpenWhenPage';
import { VoiceClipPlayer, VoiceRecorder } from '../../components/common/VoiceRecorder';

const DUMP_COLORS = ['#FFF0F4', '#FFF8E8', '#EEF7F0', '#F2EEFA'];

export const DiaryHubPage: React.FC = () => {
  const {
    diaryTab,
    setDiaryTab,
    voiceEntries,
    saveVoiceEntry,
    deleteVoiceEntry,
    brainDumps,
    saveBrainDump,
    deleteBrainDump,
    requestConfirm,
    showToast,
    preferences,
    readyUnlockCount,
  } = useDiary();

  const todayStr = getTodayDateStr();

  // Voice Diary form state
  const [voiceTitle, setVoiceTitle] = useState('');
  const [voiceMood, setVoiceMood] = useState<MoodId>('peaceful');
  const [voiceNote, setVoiceNote] = useState('');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [pendingAudio, setPendingAudio] = useState<{ url: string; duration: number } | null>(null);
  const [editingTranscriptId, setEditingTranscriptId] = useState<string | null>(null);
  const [transcriptDraft, setTranscriptDraft] = useState('');

  // Brain Dump state
  const [dumpText, setDumpText] = useState('');

  const handleSaveVoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingAudio) {
      showToast('Record a voice note first 🎙️', 'info');
      return;
    }
    await saveVoiceEntry({
      id: generateId('voice'),
      title: voiceTitle.trim() || `Voice Note • ${formatReadableDate(todayStr)}`,
      date: todayStr,
      mood: voiceMood,
      audioUrl: pendingAudio.url,
      durationSec: pendingAudio.duration,
      note: voiceNote.trim(),
      transcript: voiceTranscript.trim() || undefined,
      tags: [],
      createdAt: new Date().toISOString(),
    });
    setVoiceTitle('');
    setVoiceNote('');
    setVoiceTranscript('');
    setPendingAudio(null);
    showToast('Voice diary saved 🎙️💌');
  };

  const handleSaveTranscriptEdit = async (v: VoiceDiaryEntry) => {
    await saveVoiceEntry({ ...v, transcript: transcriptDraft.trim() || undefined });
    setEditingTranscriptId(null);
    showToast('Transcript updated ✨');
  };

  const handleAddDump = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dumpText.trim()) return;
    await saveBrainDump({
      id: generateId('dump'),
      date: todayStr,
      text: dumpText.trim(),
      color: DUMP_COLORS[brainDumps.length % DUMP_COLORS.length],
      tags: [],
      createdAt: new Date().toISOString(),
    });
    setDumpText('');
    showToast('Released onto paper ☁️');
  };

  const tabs: { id: DiaryTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'daily', label: 'Daily Journal', icon: BookOpen },
    { id: 'voice', label: 'Voice Diary', icon: Mic },
    { id: 'future-me', label: 'Future Me', icon: MailOpen, badge: readyUnlockCount > 0 ? readyUnlockCount : undefined },
    { id: 'open-when', label: 'Open When...', icon: Mail },
    { id: 'gratitude', label: 'Gratitude', icon: HeartHandshake },
    { id: 'brain-dump', label: 'Brain Dump', icon: Cloud },
  ];

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-hand text-4xl font-bold text-[var(--text-main)]">My Diary</h1>
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = diaryTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setDiaryTab(t.id)}
                className={`px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition ${
                  active
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-[var(--accent-soft)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                {t.badge && (
                  <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px]">
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {diaryTab === 'daily' && <DailyJournalPage />}
      {diaryTab === 'future-me' && <FutureMePage />}
      {diaryTab === 'open-when' && <OpenWhenPage />}
      {diaryTab === 'gratitude' && <GratitudePage />}

      {/* VOICE DIARY */}
      {diaryTab === 'voice' && (
        <div className="space-y-6 max-w-4xl">
          <form onSubmit={handleSaveVoice} className="diary-card p-6 space-y-4">
            <div>
              <h2 className="font-hand text-3xl font-bold">Voice Diary Studio 🎙️</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Record, pause, resume, preview with live waveform, and optionally capture or edit a transcript.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={voiceTitle}
                onChange={(e) => setVoiceTitle(e.target.value)}
                placeholder="Recording title (e.g., Late Night Reflection)"
                className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              />
              <select
                value={voiceMood}
                onChange={(e) => setVoiceMood(e.target.value as MoodId)}
                className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
              >
                {MOODS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.emoji} {m.label}
                  </option>
                ))}
              </select>
            </div>

            <VoiceRecorder
              enableSpeechToText
              onRecorded={(url, duration, liveTranscript) => {
                setPendingAudio({ url, duration });
                if (liveTranscript) setVoiceTranscript(liveTranscript);
              }}
            />

            {pendingAudio && (
              <div className="p-4 rounded-2xl bg-[var(--bg-card-alt)]/50 border border-[var(--border-color)] space-y-3">
                <div className="text-xs font-bold text-[var(--accent)]">Preview Before Saving</div>
                <VoiceClipPlayer
                  audioUrl={pendingAudio.url}
                  durationSec={pendingAudio.duration}
                  onRemove={() => setPendingAudio(null)}
                />
                <div>
                  <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">
                    Transcript (editable — captured via speech-to-text when supported, or write your own)
                  </label>
                  <textarea
                    rows={3}
                    value={voiceTranscript}
                    onChange={(e) => setVoiceTranscript(e.target.value)}
                    placeholder="Edit or add your transcript here..."
                    className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-sm outline-none"
                  />
                </div>
              </div>
            )}

            <input
              type="text"
              value={voiceNote}
              onChange={(e) => setVoiceNote(e.target.value)}
              placeholder="Optional mood note or context..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold"
              >
                Save Audio &amp; Transcript
              </button>
            </div>
          </form>

          {/* Voice Diary Library */}
          <div className="space-y-3">
            <h3 className="font-hand text-3xl font-bold">Voice Diary Library ({voiceEntries.length})</h3>
            {voiceEntries.length === 0 ? (
              <div className="diary-card p-8 text-center text-sm text-[var(--text-muted)]">
                Your recorded voice entries and transcripts will live here privately 🎧
              </div>
            ) : (
              voiceEntries.map((v) => (
                <div key={v.id} className="diary-card p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--accent)] font-bold">
                        <span>{formatReadableDate(v.date)}</span>
                        <span>• {MOOD_MAP[v.mood]?.emoji} {MOOD_MAP[v.mood]?.label}</span>
                        {v.transcript && (
                          <span className="px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[10px] inline-flex items-center gap-1">
                            <FileText className="w-3 h-3" /> Transcript
                          </span>
                        )}
                      </div>
                      <h4 className="font-hand text-2xl font-bold mt-0.5">{v.title}</h4>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => {
                          setEditingTranscriptId(editingTranscriptId === v.id ? null : v.id);
                          setTranscriptDraft(v.transcript || '');
                        }}
                        className="p-2 rounded-xl border border-[var(--border-color)] text-xs font-bold flex items-center gap-1"
                        title="Edit transcript"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          requestConfirm({
                            title: 'Delete voice note?',
                            message: 'This audio diary entry will be permanently deleted.',
                            onConfirm: () => deleteVoiceEntry(v.id),
                          })
                        }
                        className="p-2 rounded-xl border border-[var(--border-color)] text-rose-500"
                        title="Delete recording"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <VoiceClipPlayer audioUrl={v.audioUrl} durationSec={v.durationSec} />

                  {editingTranscriptId === v.id ? (
                    <div className="space-y-2 pt-1">
                      <textarea
                        rows={3}
                        value={transcriptDraft}
                        onChange={(e) => setTranscriptDraft(e.target.value)}
                        placeholder="Write or refine transcript..."
                        className="w-full p-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs outline-none"
                      />
                      <button
                        onClick={() => handleSaveTranscriptEdit(v)}
                        className="px-3.5 py-1.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold"
                      >
                        Save Transcript
                      </button>
                    </div>
                  ) : (
                    v.transcript && (
                      <div className="p-3 rounded-xl bg-[var(--bg-card-alt)]/50 text-xs leading-relaxed">
                        <strong className="text-[var(--secondary)]">Transcript:</strong> {v.transcript}
                      </div>
                    )
                  )}

                  {v.note && <p className="text-xs text-[var(--text-muted)]">{v.note}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* BRAIN DUMP */}
      {diaryTab === 'brain-dump' && (
        <div className="space-y-6 max-w-4xl">
          <form onSubmit={handleAddDump} className="diary-card p-6 space-y-3">
            <h2 className="font-hand text-3xl font-bold">Unfiltered Brain Dump 💭</h2>
            <p className="text-xs text-[var(--text-muted)]">
              No structure, no judgment—drop racing thoughts here so your mind can rest.
            </p>
            <textarea
              rows={4}
              value={dumpText}
              onChange={(e) => setDumpText(e.target.value)}
              placeholder="Write whatever is swirling around in your head..."
              className="w-full p-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)] paper-dotted"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Let It Out
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {brainDumps.length === 0 ? (
              <div className="sm:col-span-2 diary-card p-8 text-center text-sm text-[var(--text-muted)]">
                Your brain dump cards will appear here whenever you need a quick mental reset ☁️
              </div>
            ) : (
              brainDumps.map((d) => (
                <div
                  key={d.id}
                  style={{ backgroundColor: preferences.darkMode ? 'var(--bg-card)' : d.color }}
                  className="diary-card p-4 flex flex-col justify-between"
                >
                  <p className="text-sm whitespace-pre-line leading-relaxed">{d.text}</p>
                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-black/5 text-xs text-[var(--text-muted)]">
                    <span>{formatReadableDate(d.date)}</span>
                    <button onClick={() => deleteBrainDump(d.id)} className="text-rose-500 hover:underline">
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
