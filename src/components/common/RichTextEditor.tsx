import React, { useEffect, useRef, useState } from 'react';
import { Bold, Italic, Underline, List, Heading2, Link2, Smile } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  paperClass?: string;
}

const QUICK_EMOJIS = ['🌸', '🎀', '✨', '💌', '🍓', '☁️', '🌙', '🌷', '🦋', '☕', '💖', '🌿', '🧸', '📸', '🎶', '🌻'];

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Pour your heart out here... everything stays private & safe.',
  paperClass = 'paper-lined',
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const lastHtmlRef = useRef<string>(value);

  useEffect(() => {
    if (editorRef.current && value !== editorRef.current.innerHTML && value !== lastHtmlRef.current) {
      editorRef.current.innerHTML = value || '';
      lastHtmlRef.current = value || '';
    }
  }, [value]);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value && !editorRef.current.innerHTML) {
      editorRef.current.innerHTML = value || '';
    }
  }, []);

  const exec = (cmd: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    if (editorRef.current) {
      lastHtmlRef.current = editorRef.current.innerHTML;
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleLink = () => {
    const url = window.prompt('Paste a link URL (e.g., https://...):');
    if (url) {
      const safeUrl = url.startsWith('http') ? url : `https://${url}`;
      exec('createLink', safeUrl);
    }
  };

  const insertEmoji = (emoji: string) => {
    exec('insertText', emoji);
    setShowEmojiPicker(false);
  };

  const wordCount = (value || '')
    .replace(/<[^>]+>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <div className="rounded-2xl border border-[var(--border-color)] overflow-hidden bg-[var(--bg-card)]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-[var(--border-color)] bg-[var(--bg-card-alt)]/70">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => exec('bold')}
            title="Bold"
            className="p-2 rounded-lg hover:bg-[var(--accent-soft)] text-[var(--text-main)] transition"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => exec('italic')}
            title="Italic"
            className="p-2 rounded-lg hover:bg-[var(--accent-soft)] text-[var(--text-main)] transition"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => exec('underline')}
            title="Underline"
            className="p-2 rounded-lg hover:bg-[var(--accent-soft)] text-[var(--text-main)] transition"
          >
            <Underline className="w-4 h-4" />
          </button>
          <div className="w-px h-5 bg-[var(--border-color)] mx-1" />
          <button
            type="button"
            onClick={() => exec('formatBlock', '<h2>')}
            title="Handwritten Heading"
            className="p-2 rounded-lg hover:bg-[var(--accent-soft)] text-[var(--text-main)] transition"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => exec('insertUnorderedList')}
            title="Bullet List"
            className="p-2 rounded-lg hover:bg-[var(--accent-soft)] text-[var(--text-main)] transition"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleLink}
            title="Insert Link"
            className="p-2 rounded-lg hover:bg-[var(--accent-soft)] text-[var(--text-main)] transition"
          >
            <Link2 className="w-4 h-4" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowEmojiPicker((s) => !s)}
              title="Insert Emoji"
              className="p-2 rounded-lg hover:bg-[var(--accent-soft)] text-[var(--text-main)] transition flex items-center gap-1 text-xs font-medium"
            >
              <Smile className="w-4 h-4" />
            </button>
            {showEmojiPicker && (
              <div className="absolute left-0 top-10 z-30 p-2 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-xl grid grid-cols-4 gap-1 w-44">
                {QUICK_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => insertEmoji(em)}
                    className="p-1.5 rounded-lg hover:bg-[var(--accent-soft)] text-lg transition"
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <span className="text-xs text-[var(--text-muted)] px-2">
          {wordCount} {wordCount === 1 ? 'word' : 'words'}
        </span>
      </div>

      {/* Editable Paper Surface */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={(e) => {
          const html = (e.target as HTMLDivElement).innerHTML;
          lastHtmlRef.current = html;
          onChange(html);
        }}
        className={`rich-editor-area min-h-[240px] p-5 outline-none leading-8 text-[var(--text-main)] ${paperClass}`}
      />
    </div>
  );
};
