import React from 'react';
import { AlertCircle, X } from 'lucide-react';
import { useDiary } from '../../context/DiaryContext';

export const ConfirmModal: React.FC = () => {
  const { confirmState, closeConfirm } = useDiary();
  if (!confirmState) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-xs p-4">
      <div className="diary-card max-w-md w-full p-6 relative animate-in fade-in zoom-in-95">
        <button
          onClick={closeConfirm}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-black/5 text-[var(--text-muted)]"
          aria-label="Close dialog"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent)] shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[var(--text-main)]">{confirmState.title}</h3>
            <p className="text-sm text-[var(--text-muted)] mt-1">{confirmState.message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2.5 mt-5">
          <button
            onClick={closeConfirm}
            className="px-4 py-2 rounded-xl border border-[var(--border-color)] text-sm font-semibold hover:bg-[var(--bg-card-alt)] transition"
          >
            Keep It
          </button>
          <button
            onClick={() => {
              confirmState.onConfirm();
              closeConfirm();
            }}
            className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold transition shadow-sm"
          >
            {confirmState.confirmLabel || 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};
