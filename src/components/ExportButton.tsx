import { useState } from 'react';
import { SessionRepo } from '../data/sessionRepository';
import { ProjectRepo } from '../data/projectRepository';
import { FeedbackRepo } from '../data/feedbackRepository';
import { Download } from 'lucide-react';

export function ExportButton() {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const sessions = await SessionRepo.getAll();
      const projects = await ProjectRepo.getAll();
      const feedback = await FeedbackRepo.getAll();

      // Strip embeddings from export (they're large and re-generated on demand)
      const sessionsExport = sessions.map(({ embedding: _e, ...rest }) => rest);

      const payload = {
        exportedAt: new Date().toISOString(),
        version: '2',
        sessions: sessionsExport,
        projects,
        feedback
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const date = new Date().toISOString().slice(0, 10);
      const a = document.createElement('a');
      a.href = url;
      a.download = `phytracker-export-${date}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={exporting}
      className="flex items-center gap-2 text-sm text-content-muted hover:text-content-main px-3 py-2 rounded-lg hover:bg-surface-panel transition-colors disabled:opacity-50"
    >
      <Download size={15} />
      {exporting ? 'Exporting…' : 'Export JSON'}
    </button>
  );
}
