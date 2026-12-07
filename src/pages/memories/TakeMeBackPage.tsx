import React, { useMemo, useState } from 'react';
import { EyeOff, Shuffle, Sparkles } from 'lucide-react';
import { useDiary } from '../../context/DiaryContext';
import { formatReadableDate, getTodayDateStr } from '../../utils/dateUtils';
import { stripHtml } from '../../utils/imageUtils';
import { StickerGraphic, WashiTapeStrip } from '../../components/common/Decorations';
import { VoiceClipPlayer } from '../../components/common/VoiceRecorder';

type RandomCandidate = {
  key: string;
  kind: 'entry' | 'memory' | 'voice' | 'scrapbook' | 'letter';
  id: string;
  date: string;
  title: string;
  preview: string;
  photoUrl?: string;
  audioUrl?: string;
  durationSec?: number;
};

export const TakeMeBackPage: React.FC = () => {
  const {
    entries,
    memories,
    voiceEntries,
    scrapbooks,
    letters,
    saveEntry,
    saveMemory,
    saveVoiceEntry,
    saveScrapbook,
    saveLetter,
    openEntryById,
    setMemoriesTab,
    setActivePage,
    setCreateTab,
    setDiaryTab,
    showToast,
  } = useDiary();

  const todayStr = getTodayDateStr();
  const [selected, setSelected] = useState<RandomCandidate | null>(null);
  const [lastKey, setLastKey] = useState<string | null>(null);

  const eligiblePool = useMemo<RandomCandidate[]>(() => {
    const items: RandomCandidate[] = [];

    for (const e of entries) {
      if (e.excludeFromRandom) continue;
      items.push({
        key: `entry-${e.id}`,
        kind: 'entry',
        id: e.id,
        date: e.date,
        title: e.title || 'Diary Page',
        preview: stripHtml(e.contentHtml) || e.prompts.wantToRemember || e.prompts.madeMeSmile || e.prompts.feeling || 'A quiet page from your diary.',
        photoUrl: e.photos[0]?.dataUrl,
      });
    }

    for (const m of memories) {
      if (m.excludeFromRandom) continue;
      if (m.unlockDate && m.unlockDate > todayStr) continue;
      items.push({
        key: `memory-${m.id}`,
        kind: 'memory',
        id: m.id,
        date: m.date,
        title: m.title,
        preview: m.description || m.songTitle || m.location || 'A special keepsake from your Museum.',
        photoUrl: m.coverImage || m.photos[0],
        audioUrl: m.voiceUrl,
      });
    }

    for (const v of voiceEntries) {
      if (v.excludeFromRandom) continue;
      items.push({
        key: `voice-${v.id}`,
        kind: 'voice',
        id: v.id,
        date: v.date,
        title: v.title,
        preview: v.transcript || v.note || 'Voice diary recording',
        audioUrl: v.audioUrl,
        durationSec: v.durationSec,
      });
    }

    for (const s of scrapbooks) {
      if (s.excludeFromRandom) continue;
      const photoEl = s.elements.find((el) => el.type === 'photo' && el.imageDataUrl);
      items.push({
        key: `scrapbook-${s.id}`,
        kind: 'scrapbook',
        id: s.id,
        date: s.updatedAt.slice(0, 10),
        title: s.title,
        preview: `Scrapbook creation with ${s.elements.length} layered keepsakes.`,
        photoUrl: photoEl?.imageDataUrl,
      });
    }

    for (const l of letters) {
      if (l.excludeFromRandom) continue;
      if (l.status === 'opened' && l.openDate <= todayStr) {
        items.push({
          key: `letter-${l.id}`,
          kind: 'letter',
          id: l.id,
          date: l.writtenDate,
          title: l.title,
          preview: l.body,
          photoUrl: l.attachments?.[0]?.dataUrl,
        });
      }
    }

    return items;
  }, [entries, memories, voiceEntries, scrapbooks, letters, todayStr]);

  const pickNext = () => {
    if (eligiblePool.length === 0) {
      showToast('Save a diary entry, memory, voice note, or scrapbook first! 🌸', 'info');
      return;
    }
    const candidates =
      eligiblePool.length > 1 && lastKey
        ? eligiblePool.filter((c) => c.key !== lastKey)
        : eligiblePool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    setSelected(chosen);
    setLastKey(chosen.key);
  };

  const handleOpenFull = (c: RandomCandidate) => {
    if (c.kind === 'entry') openEntryById(c.id);
    else if (c.kind === 'memory') {
      setMemoriesTab('museum');
      setActivePage('memories');
    } else if (c.kind === 'voice') {
      setDiaryTab('voice');
      setActivePage('diary');
    } else if (c.kind === 'scrapbook') {
      setCreateTab('scrapbook');
      setActivePage('create');
    } else if (c.kind === 'letter') {
      setDiaryTab('future-me');
      setActivePage('diary');
    }
  };

  const handleExclude = async (c: RandomCandidate) => {
    if (c.kind === 'entry') {
      const target = entries.find((e) => e.id === c.id);
      if (target) await saveEntry({ ...target, excludeFromRandom: true });
    } else if (c.kind === 'memory') {
      const target = memories.find((m) => m.id === c.id);
      if (target) await saveMemory({ ...target, excludeFromRandom: true });
    } else if (c.kind === 'voice') {
      const target = voiceEntries.find((v) => v.id === c.id);
      if (target) await saveVoiceEntry({ ...target, excludeFromRandom: true });
    } else if (c.kind === 'scrapbook') {
      const target = scrapbooks.find((s) => s.id === c.id);
      if (target) await saveScrapbook({ ...target, excludeFromRandom: true });
    } else if (c.kind === 'letter') {
      const target = letters.find((l) => l.id === c.id);
      if (target) await saveLetter({ ...target, excludeFromRandom: true });
    }
    showToast('Excluded from Take Me Back discovery 🕊️', 'info');
    setSelected(null);
  };

  return (
    <div className="max-w-2xl mx-auto py-4 space-y-6 text-center">
      <div className="diary-card p-8 space-y-4 relative overflow-hidden">
        <WashiTapeStrip pattern="blush-dots" rotation={-4} className="mx-auto -mt-10 mb-2" />
        <StickerGraphic stickerId="sparkle" size={48} className="mx-auto" />
        <h2 className="font-hand text-4xl font-bold">Take Me Back ✨</h2>
        <p className="text-sm text-[var(--text-muted)]">
          Rediscover an old diary page, photograph, voice recording, scrapbook creation, or opened letter ({eligiblePool.length} eligible).
        </p>
        <button
          onClick={pickNext}
          className="px-7 py-3.5 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold text-sm inline-flex items-center gap-2 shadow-md transition cursor-pointer"
        >
          <Shuffle className="w-4 h-4" />
          <span>{selected ? 'Another Memory' : 'Take Me Back'}</span>
        </button>
      </div>

      {selected && (
        <div className="diary-card p-6 sm:p-7 text-left space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--accent)]">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> Remember this little moment?
            </span>
            <span>{formatReadableDate(selected.date)}</span>
          </div>

          <h3 className="font-hand text-3xl font-bold text-[var(--text-main)]">{selected.title}</h3>

          {selected.photoUrl && (
            <img
              src={selected.photoUrl}
              alt={selected.title}
              className="w-full max-h-72 object-cover rounded-2xl border border-[var(--border-color)]"
            />
          )}

          {selected.audioUrl && (
            <VoiceClipPlayer audioUrl={selected.audioUrl} durationSec={selected.durationSec || 0} />
          )}

          <p className="text-sm text-[var(--text-main)] leading-relaxed whitespace-pre-line">
            {selected.preview}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-color)]">
            <div className="flex gap-2">
              <button
                onClick={() => handleOpenFull(selected)}
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold"
              >
                Open Full Memory
              </button>
              <button
                onClick={pickNext}
                className="px-4 py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold"
              >
                Another Memory
              </button>
            </div>

            <button
              onClick={() => handleExclude(selected)}
              className="text-xs text-[var(--text-muted)] hover:text-rose-500 flex items-center gap-1"
            >
              <EyeOff className="w-3.5 h-3.5" /> Exclude from random
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
