import React, { useState } from 'react';
import { CloudUpload, X } from 'lucide-react';
import { useDiary } from '../../context/DiaryContext';

export const LocalMigrationBanner: React.FC = () => {
  const { authUser, pendingLocalCount, migrateLocalDataToCloud, dismissLocalMigration, showToast } = useDiary();
  const [migrating, setMigrating] = useState(false);

  if (!authUser || pendingLocalCount <= 0) return null;

  const handleImport = async () => {
    setMigrating(true);
    try {
      await migrateLocalDataToCloud();
    } catch {
      showToast('Could not import some items—check your Supabase table setup.', 'error');
    } finally {
      setMigrating(false);
    }
  };

  return (
    <div className="diary-card p-4 mb-5 bg-[var(--bg-card-alt)] border-dashed flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 text-sm">
        <CloudUpload className="w-5 h-5 text-[var(--accent)] shrink-0" />
        <div>
          <strong>Found {pendingLocalCount} local diary items</strong> saved on this device before signing in.
          <p className="text-xs text-[var(--text-muted)]">
            Import them safely into your private account without overwriting anything.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleImport}
          disabled={migrating}
          className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold transition disabled:opacity-60"
        >
          {migrating ? 'Importing...' : 'Import to My Account'}
        </button>
        <button
          onClick={dismissLocalMigration}
          className="p-1.5 rounded-lg hover:bg-black/5 text-[var(--text-muted)]"
          title="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

