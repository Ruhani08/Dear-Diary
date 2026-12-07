import React, { useState } from 'react';
import { ShieldCheck, Sparkles, X } from 'lucide-react';
import type { MoodId } from '../../types/diary';
import { generateGentleCompanionSuggestions } from '../../utils/gentleAi';

interface GentleCompanionDrawerProps {
  contentHtml: string;
  mood: MoodId;
  tags: string[];
  onPickTitle: (title: string) => void;
  onInsertPrompt: (text: string) => void;
  onClose: () => void;
}

export const GentleCompanionDrawer: React.FC<GentleCompanionDrawerProps> = ({
  contentHtml,
  mood,
  tags,
  onPickTitle,
  onInsertPrompt,
  onClose,
}) => {
  const [permissionGranted, setPermissionGranted] = useState(false);

  const suggestions = permissionGranted
    ? generateGentleCompanionSuggestions(contentHtml, mood, tags)
    : null;

  return (
    <div className="p-4 rounded-2xl bg-[var(--bg-card-alt)]/80 border border-[var(--border-color)] space-y-3 mb-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[var(--accent)] flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" /> Gentle Writing Companion (Optional)
        </span>
        <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-black/5">
          <X className="w-4 h-4" />
        </button>
      </div>

      {!permissionGranted ? (
        <div className="space-y-3 text-xs">
          <div className="flex items-start gap-2 text-[var(--text-muted)]">
            <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <span>
              Your original writing is never modified or sent to any external server. May I read this draft locally on your device to suggest title ideas, organize thoughts, and offer gentle reflection questions?
            </span>
          </div>
          <button
            type="button"
            onClick={() => setPermissionGranted(true)}
            className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white font-bold"
          >
            Yes, Help Gently
          </button>
        </div>
      ) : (
        suggestions && (
          <div className="space-y-3 text-xs">
            {/* Title Ideas */}
            <div>
              <div className="font-bold text-[var(--text-muted)] mb-1">Title Suggestions (click to use):</div>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.titleIdeas.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onPickTitle(t)}
                    className="px-2.5 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--accent)] font-semibold"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Organized Thoughts */}
            {suggestions.organizedThoughts.length > 0 && (
              <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] space-y-2">
                <div className="font-bold text-[var(--accent)]">Organized Themes from Your Words:</div>
                {suggestions.organizedThoughts.map((grp) => (
                  <div key={grp.label}>
                    <div className="font-bold text-[11px] text-[var(--text-muted)]">{grp.label}</div>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {grp.points.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {/* Gentle Reflection Questions */}
            <div>
              <div className="font-bold text-[var(--text-muted)] mb-1">Gentle Reflection Questions (click to insert below):</div>
              <div className="space-y-1">
                {suggestions.reflectionQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onInsertPrompt(q)}
                    className="block w-full text-left p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--accent)]"
                  >
                    + {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Affirmation */}
            <div className="p-2.5 rounded-xl bg-[var(--accent-soft)]/60 italic text-[var(--text-main)]">
              🌷 {suggestions.affirmation}
            </div>
          </div>
        )
      )}
    </div>
  );
};
