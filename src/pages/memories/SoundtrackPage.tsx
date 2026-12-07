import React, { useRef, useState } from 'react';
import { Disc3, ExternalLink, ImagePlus, Music, Plus, Trash2 } from 'lucide-react';
import { useDiary } from '../../context/DiaryContext';
import type { SoundtrackItem } from '../../types/diary';
import { formatReadableDate, generateId, getTodayDateStr } from '../../utils/dateUtils';
import { processImageFile } from '../../utils/imageUtils';
import { validateImageFile } from '../../utils/mediaValidation';

export const SoundtrackPage: React.FC = () => {
  const { soundtracks, entries, memories, scrapbooks, saveSoundtrack, deleteSoundtrack, requestConfirm, showToast } =
    useDiary();

  const [songTitle, setSongTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [story, setStory] = useState('');
  const [date, setDate] = useState(getTodayDateStr());
  const [musicLink, setMusicLink] = useState('');
  const [albumArtUrl, setAlbumArtUrl] = useState<string | undefined>(undefined);
  const [linkedType, setLinkedType] = useState<SoundtrackItem['linkedType']>('date');
  const [linkedId, setLinkedId] = useState('');

  const artRef = useRef<HTMLInputElement>(null);

  const handleArtUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      showToast(err, 'error');
      return;
    }
    setAlbumArtUrl(await processImageFile(file, 600));
    e.target.value = '';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!songTitle.trim() || !artist.trim()) {
      showToast('Enter both song title and artist 🎧', 'info');
      return;
    }

    let linkedLabel = '';
    if (linkedType === 'entry' && linkedId) {
      linkedLabel = entries.find((x) => x.id === linkedId)?.title || 'Diary Entry';
    } else if (linkedType === 'memory' && linkedId) {
      linkedLabel = memories.find((x) => x.id === linkedId)?.title || 'Memory';
    } else if (linkedType === 'scrapbook' && linkedId) {
      linkedLabel = scrapbooks.find((x) => x.id === linkedId)?.title || 'Scrapbook Page';
    }

    await saveSoundtrack({
      id: generateId('snd'),
      songTitle: songTitle.trim(),
      artist: artist.trim(),
      albumArtUrl,
      musicLink: musicLink.trim() || undefined,
      story: story.trim(),
      date,
      linkedType,
      linkedId: linkedId || undefined,
      linkedLabel: linkedLabel || undefined,
      createdAt: new Date().toISOString(),
    });

    setSongTitle('');
    setArtist('');
    setStory('');
    setMusicLink('');
    setAlbumArtUrl(undefined);
    setLinkedId('');
    showToast('Added to Soundtrack of My Life 🎧');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <form onSubmit={handleSave} className="diary-card p-6 space-y-4">
        <div>
          <h2 className="font-hand text-3xl font-bold flex items-center gap-2">
            <Disc3 className="w-6 h-6 text-[var(--accent)]" />
            <span>Soundtrack of My Life</span>
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Save songs that define a season, diary entry, memory, or milestone—with your own album art &amp; story.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={songTitle}
            onChange={(e) => setSongTitle(e.target.value)}
            placeholder="Song title *"
            required
            className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm font-bold outline-none"
          />
          <input
            type="text"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            placeholder="Artist *"
            required
            className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs font-bold outline-none"
          />
        </div>

        <textarea
          rows={2}
          value={story}
          onChange={(e) => setStory(e.target.value)}
          placeholder="Why this song reminds me of this moment..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none"
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={linkedType}
            onChange={(e) => {
              setLinkedType(e.target.value as SoundtrackItem['linkedType']);
              setLinkedId('');
            }}
            className="px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs font-bold"
          >
            <option value="date">Associate with Date</option>
            <option value="entry">Associate with Diary Entry</option>
            <option value="memory">Associate with Memory</option>
            <option value="scrapbook">Associate with Scrapbook</option>
            <option value="milestone">Personal Milestone</option>
          </select>

          {linkedType === 'entry' && (
            <select
              value={linkedId}
              onChange={(e) => setLinkedId(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs"
            >
              <option value="">Select entry...</option>
              {entries.map((e) => (
                <option key={e.id} value={e.id}>{e.title || e.date}</option>
              ))}
            </select>
          )}
          {linkedType === 'memory' && (
            <select
              value={linkedId}
              onChange={(e) => setLinkedId(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs"
            >
              <option value="">Select memory...</option>
              {memories.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          )}
          {linkedType === 'scrapbook' && (
            <select
              value={linkedId}
              onChange={(e) => setLinkedId(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs"
            >
              <option value="">Select scrapbook...</option>
              {scrapbooks.map((s) => (
                <option key={s.id} value={s.id}>{s.title}</option>
              ))}
            </select>
          )}

          <input
            type="url"
            value={musicLink}
            onChange={(e) => setMusicLink(e.target.value)}
            placeholder="Optional link (Spotify / Apple / YouTube)"
            className="px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-xs outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => artRef.current?.click()}
              className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] text-xs font-bold flex items-center gap-1.5"
            >
              <ImagePlus className="w-4 h-4 text-[var(--accent)]" /> {albumArtUrl ? 'Art Uploaded' : 'Upload Album Art'}
            </button>
            <input ref={artRef} type="file" accept="image/*" onChange={handleArtUpload} className="hidden" />
            {albumArtUrl && <img src={albumArtUrl} alt="Album art" className="w-10 h-10 rounded-lg object-cover border" />}
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Save Song Card
          </button>
        </div>
      </form>

      {/* Playlist-style Scrapbook Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {soundtracks.length === 0 ? (
          <div className="md:col-span-2 diary-card p-8 text-center text-sm text-[var(--text-muted)]">
            Build your personal playlist of moments above 🎶
          </div>
        ) : (
          soundtracks.map((s) => (
            <div key={s.id} className="diary-card p-4 flex gap-4 items-start group">
              {s.albumArtUrl ? (
                <img src={s.albumArtUrl} alt={s.songTitle} className="w-20 h-20 rounded-2xl object-cover shrink-0 shadow-xs" />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent)] shrink-0">
                  <Music className="w-8 h-8" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-bold text-base truncate">{s.songTitle}</h3>
                    <p className="text-xs text-[var(--text-muted)]">{s.artist} • {formatReadableDate(s.date)}</p>
                  </div>
                  <button
                    onClick={() =>
                      requestConfirm({
                        title: 'Remove song card?',
                        message: `Remove "${s.songTitle}" from your soundtrack?`,
                        onConfirm: () => deleteSoundtrack(s.id),
                      })
                    }
                    className="opacity-0 group-hover:opacity-100 p-1 text-rose-500 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {s.story && <p className="text-xs mt-2 leading-relaxed">{s.story}</p>}

                <div className="flex flex-wrap items-center gap-2 mt-2.5">
                  {s.linkedLabel && (
                    <span className="px-2 py-0.5 rounded-full bg-[var(--bg-card-alt)] text-[10px] font-bold text-[var(--secondary)]">
                      Linked: {s.linkedLabel}
                    </span>
                  )}
                  {s.musicLink && (
                    <a
                      href={s.musicLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-bold text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                    >
                      Open Link <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
