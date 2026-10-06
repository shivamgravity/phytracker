import { Project, WorkSession } from '../data/types';
import { formatDurationHuman, formatTime } from '../utils/time';
import { getProjectColor } from './WorkSummary';
import { Plus } from 'lucide-react';

interface Props {
  sessions: WorkSession[];
  projects: Project[];
  onSelectSession: (session: WorkSession) => void;
  onAddManualSession?: () => void;
}

/** Chronological timeline of all sessions today. Gaps > 10 minutes are shown as breaks. */
export function Timeline({ sessions, projects, onSelectSession, onAddManualSession }: Props) {
  const projectMap = new Map(projects.map((p, i) => [p.id, { name: p.name, idx: i }]));

  const completed = sessions
    .filter((s) => s.endTime != null)
    .sort((a, b) => b.startTime - a.startTime);

  if (completed.length === 0) {
    return (
      <div className="text-content-muted text-center py-10 flex flex-col items-center">
        <p className="mb-4">No completed sessions today.</p>
        {onAddManualSession && (
          <button 
            onClick={onAddManualSession}
            className="flex items-center gap-1 px-3 py-1.5 text-sm bg-btn-primary-bg/20 text-indigo-700 dark:text-indigo-400 hover:bg-btn-primary-bg/30 rounded-lg transition-colors border border-indigo-300 dark:border-indigo-500/30"
          >
            <Plus size={16} /> Add Manual Task
          </button>
        )}
      </div>
    );
  }

  const items: Array<{ type: 'session'; session: WorkSession } | { type: 'break'; durationMs: number }> = [];

  for (let i = 0; i < completed.length; i++) {
    items.push({ type: 'session', session: completed[i] });
    if (i < completed.length - 1) {
      const gapMs = completed[i].startTime - (completed[i + 1].endTime ?? completed[i + 1].startTime);
      if (gapMs > 10 * 60 * 1000) {
        items.push({ type: 'break', durationMs: gapMs });
      }
    }
  }

  return (
    <div className="flex flex-col gap-1">
      {onAddManualSession && (
        <div className="flex justify-end mb-4">
          <button 
            onClick={onAddManualSession}
            className="flex items-center gap-1 px-3 py-1.5 text-sm text-indigo-700 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:bg-indigo-500/10 rounded-lg transition-colors border border-dashed border-indigo-300 dark:border-indigo-500/30 hover:border-indigo-300 dark:border-indigo-500/50"
          >
            <Plus size={14} /> Add Manual Task
          </button>
        </div>
      )}
      {items.map((item, i) => {
        if (item.type === 'break') {
          return (
            <div key={`break-${i}`} className="flex items-center gap-3 py-2 px-1">
              <div className="w-px h-6 bg-slate-300 dark:bg-slate-700 mx-[1.1rem]" />
              <span className="text-xs text-slate-400 dark:text-slate-600 italic">
                Break · {formatDurationHuman(item.durationMs)}
              </span>
            </div>
          );
        }

        const { session } = item;
        const projectInfo = session.projectId ? projectMap.get(session.projectId) : null;
        const colorClass = projectInfo ? getProjectColor(projectInfo.idx) : 'bg-slate-300 dark:bg-slate-700/30 text-content-muted border-slate-400 dark:border-slate-600/30 hover:bg-slate-300 dark:hover:bg-slate-700/50';

        return (
          <div 
            key={session.id} 
            className="flex gap-4 py-2 px-1 rounded-lg hover:bg-surface-panel/30 cursor-pointer transition-colors"
            onClick={() => onSelectSession(session)}
          >
            {/* Timeline spine */}
            <div className="flex flex-col items-center pt-0.5">
              <span className="text-xs font-mono text-content-muted w-11 text-right leading-tight">
                {formatTime(session.startTime)}
              </span>
            </div>

            {/* Dot and connector */}
            <div className="flex flex-col items-center">
              <div className="w-2 h-2 mt-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
              {i < items.length - 1 && (
                <div className="w-px flex-1 bg-slate-300 dark:bg-slate-700 mt-1 min-h-[1.5rem]" />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 pb-2">
              <p className="text-sm text-content-main leading-snug">{session.description}</p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-xs font-mono text-content-muted">
                  {formatDurationHuman(session.duration)}
                </span>
                
                {projectInfo ? (
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${colorClass}`}>
                    {projectInfo.name}
                  </span>
                ) : session.classificationStatus !== 'pending' ? (
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${colorClass}`}>
                    Unassigned
                  </span>
                ) : null}
                
                {session.classificationStatus === 'pending' && (
                  <span className="text-xs text-amber-500/80 italic">categorizing…</span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
