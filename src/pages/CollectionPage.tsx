import React, { useMemo, useState } from 'react';
import { Clock, Download, Heart, Images, Pin, Scissors, Tag } from 'lucide-react';
import { MOOD_MAP } from '../data/constants';
import { useDiary } from '../context/DiaryContext';
import { formatReadableDate, formatShortDate } from '../utils/dateUtils';
import { exportScrapbookPageToPng } from '../utils/exportUtils';
import { downloadDataUrl, stripHtml } from '../utils/imageUtils';
import { StickerGraphic } from '../components/common/Decorations';

type CollectionTab = 'favourites' | 'pinned' | 'recent' | 'photos' | 'scrapbooks' | 'tags';

export const CollectionPage: React.FC = () => {
  const { entries, memories, scrapbooks, openEntryById, setActivePage, setCreateTab, showToast } = useDiary();
  const [tab, setTab] = useState<CollectionTab>('favourites');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const favEntries = useMemo(() => entries.filter((e) => e.isFavorite), [entries]);
  const pinnedEntries = useMemo(() => entries.filter((e) => e.isPinned), [entries]);
  const pinnedMemories = useMemo(() => memories.filter((m) => m.isPinned), [memories]);
  const recentlyEdited = useMemo(
    () => [...entries].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 8),
    [entries]
  );

  const allPhotos = useMemo(() => {
    const list: { url: string; label: string; date: string }[] = [];
    for (const e of entries) {
      for (const p of e.photos) {
        list.push({ url: p.dataUrl, label: p.caption || e.title || 'Diary Photo', date: e.date });
      }
    }
    for (const m of memories) {
      for (const url of m.photos) {
        list.push({ url, label: m.title, date: m.date });
      }
    }
    return list;
  }, [entries, memories]);

  const allTags = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const e of entries) {
      for (const t of e.tags) counts[t] = (counts[t] || 0) + 1;
    }
    for (const m of memories) {
      for (const t of m.tags) counts[t] = (counts[t] || 0) + 1;
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [entries, memories]);

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="font-hand text-4xl font-bold flex items-center gap-2">
          <span>My Collection</span>
          <StickerGraphic stickerId="heart" size={32} />
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          All your favourite pages, pinned memories, recently edited entries, photos, and scrapbook creations in one cozy vault.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'favourites' as CollectionTab, label: `Favourites (${favEntries.length})`, icon: Heart },
          { id: 'pinned' as CollectionTab, label: `Pinned (${pinnedEntries.length + pinnedMemories.length})`, icon: Pin },
          { id: 'recent' as CollectionTab, label: 'Recently Edited', icon: Clock },
          { id: 'photos' as CollectionTab, label: `Photos (${allPhotos.length})`, icon: Images },
          { id: 'scrapbooks' as CollectionTab, label: `Scrapbooks (${scrapbooks.length})`, icon: Scissors },
          { id: 'tags' as CollectionTab, label: `Tags (${allTags.length})`, icon: Tag },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition ${
                tab === t.id
                  ? 'bg-[var(--accent)] text-white shadow-sm'
                  : 'bg-[var(--bg-card)] border border-[var(--border-color)] hover:bg-[var(--accent-soft)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Favourites & Recent */}
      {(tab === 'favourites' || tab === 'recent') && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(tab === 'favourites' ? favEntries : recentlyEdited).length === 0 ? (
            <div className="md:col-span-3 diary-card p-10 text-center text-sm text-[var(--text-muted)]">
              {tab === 'favourites'
                ? 'Tap the heart icon on any diary entry to save it to your Favourites 💖'
                : 'Your recently edited diary pages will show up here.'}
            </div>
          ) : (
            (tab === 'favourites' ? favEntries : recentlyEdited).map((e) => (
              <button
                key={e.id}
                onClick={() => openEntryById(e.id)}
                className="diary-card diary-card-hover p-5 text-left"
              >
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-1.5">
                  <span>{formatReadableDate(e.date)}</span>
                  <span>{MOOD_MAP[e.mood]?.emoji}</span>
                </div>
                <h3 className="font-hand text-2xl font-bold mb-1">{e.title || 'Untitled Entry'}</h3>
                <p className="text-xs text-[var(--text-muted)] line-clamp-3">
                  {stripHtml(e.contentHtml) || e.prompts.feeling || 'Open entry...'}
                </p>
              </button>
            ))
          )}
        </div>
      )}

      {/* Pinned */}
      {tab === 'pinned' && (
        <div className="space-y-4">
          {pinnedEntries.length === 0 && pinnedMemories.length === 0 ? (
            <div className="diary-card p-10 text-center text-sm text-[var(--text-muted)]">
              Pin special diary entries or memories so they are always easy to revisit 📌
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pinnedEntries.map((e) => (
                <button
                  key={e.id}
                  onClick={() => openEntryById(e.id)}
                  className="diary-card diary-card-hover p-5 text-left"
                >
                  <span className="text-[11px] font-bold text-[var(--accent)]">📌 Pinned Diary Page • {formatShortDate(e.date)}</span>
                  <h3 className="font-hand text-2xl font-bold mt-1">{e.title || 'Untitled'}</h3>
                </button>
              ))}
              {pinnedMemories.map((m) => (
                <div key={m.id} className="diary-card p-5">
                  <span className="text-[11px] font-bold text-[var(--accent)]">📌 Pinned Memory • {formatShortDate(m.date)}</span>
                  <h3 className="font-hand text-2xl font-bold mt-1">{m.title}</h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1">{m.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Photos Gallery */}
      {tab === 'photos' && (
        <div>
          {allPhotos.length === 0 ? (
            <div className="diary-card p-10 text-center text-sm text-[var(--text-muted)]">
              Photos you add to diary entries, gratitude cards, or Memory Lane will gather here 📸
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {allPhotos.map((p, idx) => (
                <div key={idx} className="diary-card p-3 pb-4 relative group">
                  <img src={p.url} alt={p.label} className="w-full h-48 object-cover rounded-xl" />
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-hand text-xl font-bold truncate">{p.label}</div>
                      <div className="text-[10px] text-[var(--text-muted)]">{formatShortDate(p.date)}</div>
                    </div>
                    <button
                      onClick={() => downloadDataUrl(p.url, `keepsake-${p.date}-${idx + 1}.jpg`)}
                      className="p-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition"
                      title="Download photo"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Scrapbook Pages */}
      {tab === 'scrapbooks' && (
        <div>
          {scrapbooks.length === 0 ? (
            <div className="diary-card p-10 text-center space-y-3">
              <p className="text-sm text-[var(--text-muted)]">You haven&apos;t saved any custom scrapbook pages yet.</p>
              <button
                onClick={() => {
                  setCreateTab('scrapbook');
                  setActivePage('create');
                }}
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold"
              >
                Open Scrapbook Studio
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {scrapbooks.map((sb) => (
                <div key={sb.id} className="diary-card p-5 flex flex-col justify-between">
                  <div>
                    <div
                      style={{ backgroundColor: sb.backgroundColor }}
                      className="h-36 rounded-xl border border-[var(--border-color)] flex items-center justify-center mb-3"
                    >
                      <span className="font-hand text-3xl text-slate-700">{sb.title}</span>
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {sb.elements.length} layered elements
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => {
                  setCreateTab('scrapbook');
                  setActivePage('create');
                }}
                      className="flex-1 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold"
                    >
                      Open Studio
                    </button>
                    <button
                      onClick={async () => {
                        await exportScrapbookPageToPng(sb);
                        showToast('Downloaded scrapbook PNG 📸');
                      }}
                      className="px-3 py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold"
                    >
                      PNG
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tags Explorer */}
      {tab === 'tags' && (
        <div className="diary-card p-6 space-y-4">
          {allTags.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] text-center py-6">
              Add #tags to your diary entries or memories to organize seasons and themes.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {allTags.map(([tag, count]) => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                      selectedTag === tag
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    }`}
                  >
                    #{tag} ({count})
                  </button>
                ))}
              </div>
              {selectedTag && (
                <div className="pt-4 border-t border-[var(--border-color)] space-y-2">
                  <div className="text-xs font-bold text-[var(--text-muted)]">
                    Entries tagged #{selectedTag}:
                  </div>
                  {entries
                    .filter((e) => e.tags.includes(selectedTag))
                    .map((e) => (
                      <button
                        key={e.id}
                        onClick={() => openEntryById(e.id)}
                        className="block w-full text-left p-3 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)] hover:border-[var(--accent)]"
                      >
                        <span className="font-bold text-sm">{e.title || 'Untitled'}</span>
                        <span className="text-xs text-[var(--text-muted)] ml-2">({formatShortDate(e.date)})</span>
                      </button>
                    ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
