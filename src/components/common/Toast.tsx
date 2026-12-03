import React from 'react';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { useDiary } from '../../context/DiaryContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useDiary();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-main)] text-sm font-medium"
        >
          {t.tone === 'success' && <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0" />}
          {t.tone === 'info' && <Info className="w-4 h-4 text-[var(--secondary)] shrink-0" />}
          {t.tone === 'error' && <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
};
