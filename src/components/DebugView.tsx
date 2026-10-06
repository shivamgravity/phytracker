import { useState } from 'react';
import { Project, WorkSession } from '../data/types';
import { ChevronDown, ChevronUp, Bug } from 'lucide-react';

interface Props {
  sessions: WorkSession[];
  projects: Project[];
}

/** Developer-only debug view showing ML clustering details for the last completed session.
 *  Toggle with Ctrl+Shift+D or the debug button. Hidden from normal users. */
export function DebugView({ sessions, projects }: Props) {
  const [open, setOpen] = useState(false);

  const lastSession = sessions
    .filter((s) => s.endTime != null && s.embedding != null)
    .sort((a, b) => (b.endTime ?? 0) - (a.endTime ?? 0))[0];

  const project = lastSession?.projectId ? projects.find(p => p.id === lastSession.projectId) : null;

  return (
    <div className="border border-border-panel rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2 px-4 py-2.5 bg-surface-panel/40 hover:bg-surface-panel/70 transition-colors text-left"
      >
        <Bug size={14} className="text-amber-700 dark:text-amber-400" />
        <span className="text-xs font-medium text-amber-700 dark:text-amber-400/80 flex-1">ML Debug (Phase 2)</span>
        {open ? <ChevronUp size={14} className="text-content-muted" /> : <ChevronDown size={14} className="text-content-muted" />}
      </button>

      {open && (
        <div className="px-4 py-3 bg-surface-panel/60 font-mono text-xs space-y-2">
          {!lastSession && (
            <p className="text-content-muted">No embedded sessions yet. Complete a session to see classification details.</p>
          )}
          {lastSession && (
            <>
              <div>
                <span className="text-content-muted">Session: </span>
                <span className="text-content-main">"{lastSession.description}"</span>
              </div>
              <div>
                <span className="text-content-muted">Status: </span>
                <span className="text-content-main">{lastSession.classificationStatus}</span>
              </div>
              <div>
                <span className="text-content-muted">Assigned Project: </span>
                <span className="text-emerald-700 dark:text-emerald-400">
                  {project?.name ?? <span className="text-amber-700 dark:text-amber-400">unassigned</span>}
                </span>
              </div>
              <div>
                <span className="text-content-muted">Confidence: </span>
                <span className="text-cyan-700 dark:text-cyan-400">
                  {lastSession.classificationConfidence?.toFixed(4) ?? 'N/A'}
                </span>
              </div>
              <div className="text-slate-400 dark:text-slate-600 border-t border-border-panel pt-2">
                Embedding dims: {lastSession.embedding?.length ?? 0} · Model: @huggingface/transformers v3
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
