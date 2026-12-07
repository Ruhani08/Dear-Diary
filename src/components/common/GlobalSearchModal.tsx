import React, { useMemo, useState } from 'react';
import { Calendar, Search, Tag, X } from 'lucide-react';
import { useDiary } from '../../context/DiaryContext';
import { formatShortDate } from '../../utils/dateUtils';
import { stripHtml } from '../../utils/imageUtils';

type SearchScope = 'all' | 'entries' | 'memories' | 'gratitude' | 'letters' | 'goals' | 'scrapbooks';

interface SearchResult {
  id: string;
  scope: Exclude<SearchScope, 'all'>;
  title: string;
  snippet: string;
  date: string;
  tags: string[];
  onOpen: () => void;
}

export const GlobalSearchModal: React.FC = () => {
  const {
    searchOpen,
    setSearchOpen,
    entries,
    voiceEntries,
    brainDumps,
    memories,
    soundtracks,
    gratitudes,
    letters,
    openWhenLetters,
    timeCapsules,
    goals,
    dreamItems,
    scrapbooks,
    visionBoards,
    openEntryById,
    setActivePage,
    setDiaryTab,
    setMemoriesTab,
    setMySpaceTab,
    setCreateTab,
  } = useDiary();

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const [tagFilter, setTagFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const allItems = useMemo<SearchResult[]>(() => {
    const close = () => setSearchOpen(false);
    const list: SearchResult[] = [];

    for (const e of entries) {
      list.push({
        id: e.id,
        scope: 'entries',
        title: e.title || `Diary Entry (${formatShortDate(e.date)})`,
        snippet: stripHtml(e.contentHtml) || e.prompts.feeling || e.category,
        date: e.date,
        tags: e.tags,
        onOpen: () => {
          openEntryById(e.id);
          close();
        },
      });
    }

    for (const v of voiceEntries) {
      list.push({
        id: v.id,
        scope: 'entries',
        title: `🎙️ ${v.title}`,
        snippet: v.note || 'Voice diary recording',
        date: v.date,
        tags: v.tags,
        onOpen: () => {
          setDiaryTab('voice');
          setActivePage('diary');
          close();
        },
      });
    }

    for (const b of brainDumps) {
      list.push({
        id: b.id,
        scope: 'entries',
        title: '💭 Brain Dump',
        snippet: b.text,
        date: b.date,
        tags: b.tags,
        onOpen: () => {
          setDiaryTab('brain-dump');
          setActivePage('diary');
          close();
        },
      });
    }

    for (const m of memories) {
      list.push({
        id: m.id,
        scope: 'memories',
        title: m.title,
        snippet: m.description || m.songTitle || m.location || m.category,
        date: m.date,
        tags: m.tags,
        onOpen: () => {
          setMemoriesTab('museum');
          setActivePage('memories');
          close();
        },
      });
    }

    for (const g of gratitudes) {
      list.push({
        id: g.id,
        scope: 'gratitude',
        title: `Gratitude (${formatShortDate(g.date)})`,
        snippet: [...g.threeThings, g.someoneSpecial, g.somethingBeautiful].filter(Boolean).join(' • '),
        date: g.date,
        tags: ['gratitude'],
        onOpen: () => {
          setDiaryTab('gratitude');
          setActivePage('diary');
          close();
        },
      });
    }

    for (const l of letters) {
      list.push({
        id: l.id,
        scope: 'letters',
        title: `💌 ${l.title}`,
        snippet: `Written ${formatShortDate(l.writtenDate)} • Opens ${formatShortDate(l.openDate)}`,
        date: l.writtenDate,
        tags: ['future-me', 'letter'],
        onOpen: () => {
          setDiaryTab('future-me');
          setActivePage('diary');
          close();
        },
      });
    }

    for (const ow of openWhenLetters) {
      list.push({
        id: ow.id,
        scope: 'letters',
        title: `✉️ ${ow.title}`,
        snippet: ow.conditionPrompt,
        date: ow.updatedAt.slice(0, 10),
        tags: ['open-when', 'letter'],
        onOpen: () => {
          setDiaryTab('open-when');
          setActivePage('diary');
          close();
        },
      });
    }

    for (const c of timeCapsules) {
      list.push({
        id: c.id,
        scope: 'memories',
        title: `⏳ ${c.title}`,
        snippet: `Time Capsule • Unlocks ${formatShortDate(c.unlockDate)}`,
        date: c.creationDate,
        tags: ['time-capsule'],
        onOpen: () => {
          setMemoriesTab('capsules');
          setActivePage('memories');
          close();
        },
      });
    }

    for (const s of soundtracks) {
      list.push({
        id: s.id,
        scope: 'memories',
        title: `🎧 ${s.songTitle} — ${s.artist}`,
        snippet: s.story || 'Soundtrack of My Life',
        date: s.date,
        tags: ['soundtrack', 'music'],
        onOpen: () => {
          setMemoriesTab('soundtrack');
          setActivePage('memories');
          close();
        },
      });
    }

    for (const g of goals) {
      list.push({
        id: g.id,
        scope: 'goals',
        title: g.title,
        snippet: g.description || g.category,
        date: g.targetDate || g.createdAt.slice(0, 10),
        tags: [g.category],
        onOpen: () => {
          setMySpaceTab('habits-goals');
          setActivePage('my-space');
          close();
        },
      });
    }

    for (const d of dreamItems) {
      list.push({
        id: d.id,
        scope: 'goals',
        title: `✨ ${d.title}`,
        snippet: d.note || d.section,
        date: d.createdAt.slice(0, 10),
        tags: [d.section, 'dream'],
        onOpen: () => {
          setMySpaceTab('dreams');
          setActivePage('my-space');
          close();
        },
      });
    }

    for (const s of scrapbooks) {
      list.push({
        id: s.id,
        scope: 'scrapbooks',
        title: `✂️ ${s.title}`,
        snippet: `Scrapbook page (${s.elements.length} elements)`,
        date: s.updatedAt.slice(0, 10),
        tags: ['scrapbook'],
        onOpen: () => {
          setCreateTab('scrapbook');
          setActivePage('create');
          close();
        },
      });
    }

    for (const vb of visionBoards) {
      list.push({
        id: vb.id,
        scope: 'scrapbooks',
        title: `✨ ${vb.title}`,
        snippet: `Vision board (${vb.cards.length} cards)`,
        date: vb.updatedAt.slice(0, 10),
        tags: ['vision-board'],
        onOpen: () => {
          setCreateTab('vision');
          setActivePage('create');
          close();
        },
      });
    }

    return list.sort((a, b) => b.date.localeCompare(a.date));
  }, [
    brainDumps,
    dreamItems,
    entries,
    goals,
    gratitudes,
    letters,
    memories,
    openEntryById,
    openWhenLetters,
    scrapbooks,
    setActivePage,
    setCreateTab,
    setDiaryTab,
    setMemoriesTab,
    setMySpaceTab,
    setSearchOpen,
    soundtracks,
    timeCapsules,
    visionBoards,
    voiceEntries,
  ]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tagQ = tagFilter.trim().replace(/^#/, '').toLowerCase();
    return allItems.filter((item) => {
      if (scope !== 'all' && item.scope !== scope) return false;
      if (dateFrom && item.date < dateFrom) return false;
      if (dateTo && item.date > dateTo) return false;
      if (tagQ && !item.tags.some((t) => t.toLowerCase().includes(tagQ))) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.snippet.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [allItems, dateFrom, dateTo, query, scope, tagFilter]);

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-xs p-4 pt-12 sm:pt-20">
      <div className="diary-card max-w-2xl w-full overflow-hidden flex flex-col max-h-[82vh]">
        {/* Search Input Header */}
        <div className="p-4 border-b border-[var(--border-color)] flex items-center gap-3">
          <Search className="w-5 h-5 text-[var(--accent)] shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search diary entries, memories, gratitude, letters, goals, scrapbooks..."
            className="flex-1 bg-transparent text-sm outline-none"
          />
          <button onClick={() => setSearchOpen(false)} className="p-1.5 rounded-xl hover:bg-black/5">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category & Filter Bar */}
        <div className="px-4 py-3 bg-[var(--bg-card-alt)]/50 border-b border-[var(--border-color)] space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'entries', label: 'Diary' },
                { id: 'memories', label: 'Memories' },
                { id: 'gratitude', label: 'Gratitude' },
                { id: 'letters', label: 'Letters' },
                { id: 'goals', label: 'Goals' },
                { id: 'scrapbooks', label: 'Scrapbooks' },
              ] as { id: SearchScope; label: string }[]
            ).map((s) => (
              <button
                key={s.id}
                onClick={() => setScope(s.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                  scope === s.id ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-card)] border border-[var(--border-color)]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-1 bg-[var(--bg-card)] px-2.5 py-1 rounded-xl border border-[var(--border-color)]">
              <Tag className="w-3 h-3 text-[var(--accent)]" />
              <input
                type="text"
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                placeholder="Filter by #tag"
                className="bg-transparent outline-none w-24 text-xs"
              />
            </div>
            <div className="flex items-center gap-1 bg-[var(--bg-card)] px-2.5 py-1 rounded-xl border border-[var(--border-color)]">
              <Calendar className="w-3 h-3 text-[var(--accent)]" />
              <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="bg-transparent outline-none text-[11px]" />
              <span>–</span>
              <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="bg-transparent outline-none text-[11px]" />
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="p-3 overflow-y-auto space-y-2">
          {results.length === 0 ? (
            <div className="text-center py-10 text-sm text-[var(--text-muted)]">
              No matching memories or pages found 🌸
            </div>
          ) : (
            results.slice(0, 40).map((r) => (
              <button
                key={`${r.scope}-${r.id}`}
                onClick={r.onOpen}
                className="w-full text-left p-3 rounded-2xl border border-[var(--border-color)] hover:border-[var(--accent)] hover:bg-[var(--bg-card-alt)]/50 transition"
              >
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span className="uppercase font-bold text-[var(--accent)]">{r.scope}</span>
                  <span>{formatShortDate(r.date)}</span>
                </div>
                <div className="font-bold text-sm mt-0.5">{r.title}</div>
                {r.snippet && <p className="text-xs text-[var(--text-muted)] line-clamp-1 mt-0.5">{r.snippet}</p>}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

