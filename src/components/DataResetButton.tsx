import { useState } from 'react';
import { SessionRepo } from '../data/sessionRepository';
import { ProjectRepo } from '../data/projectRepository';
import { FeedbackRepo } from '../data/feedbackRepository';
import { Trash2, AlertTriangle } from 'lucide-react';

interface Props {
  onReset: () => void;
}

export function DataResetButton({ onReset }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAll = async () => {
    setDeleting(true);
    try {
      await SessionRepo.deleteAll();
      await ProjectRepo.deleteAll();
      await FeedbackRepo.deleteAll();
      localStorage.removeItem('activeSessionId');
      onReset();
    } finally {
      setDeleting(false);
      setConfirming(false);
    }
  };

  if (confirming) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
        <div className="bg-surface-panel border border-border-panel rounded-xl shadow-2xl p-6 w-full max-w-sm mx-4">
          <div className="flex items-start gap-3 mb-4">
            <AlertTriangle className="text-amber-700 dark:text-amber-400 mt-0.5 flex-shrink-0" size={22} />
            <div>
              <h3 className="text-lg font-semibold text-content-main mb-1">Delete All Data?</h3>
              <p className="text-sm text-content-muted">
                This will permanently delete all locally stored sessions, projects, and activities.
                This action cannot be undone.
              </p>
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <button
              onClick={() => setConfirming(false)}
              className="px-4 py-2 text-sm text-content-muted hover:text-content-main transition-colors"
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteAll}
              disabled={deleting}
              className="px-5 py-2 text-sm bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-lg transition-colors"
            >
              {deleting ? 'Deleting…' : 'Delete Everything'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="flex items-center gap-2 text-sm font-medium text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-900/30 px-3 py-2 rounded-lg transition-colors"
    >
      <Trash2 size={15} />
      Delete All Data
    </button>
  );
}
