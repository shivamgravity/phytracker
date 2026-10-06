import { useState } from 'react';
import { Project, WorkSession } from '../data/types';
import { formatDurationHuman, formatTime } from '../utils/time';
import { ChevronDown, ChevronRight, Edit2 } from 'lucide-react';
import { ProjectSettingsModal } from './ProjectSettingsModal';

/** Deterministic color palette for project badges — cycles through 10 colors by project index. */
const PROJECT_COLORS = [
  'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-500/30',
  'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30',
  'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-500/30',
  'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-500/30',
  'bg-violet-500/20 text-violet-300 border-violet-500/30',
  'bg-cyan-100 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-300 dark:border-cyan-500/30',
  'bg-orange-500/20 text-orange-300 border-orange-500/30',
  'bg-pink-500/20 text-pink-300 border-pink-500/30',
  'bg-teal-500/20 text-teal-300 border-teal-500/30',
  'bg-sky-500/20 text-sky-300 border-sky-500/30',
];

export function getProjectColor(index: number): string {
  return PROJECT_COLORS[index % PROJECT_COLORS.length];
}

interface Props {
  projects: Project[];
  sessions: WorkSession[];
  onRefresh: () => void;
  onSelectSession: (session: WorkSession) => void;
}

export function WorkSummary({ projects, sessions, onRefresh, onSelectSession }: Props) {
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());
  const [renamingProject, setRenamingProject] = useState<Project | null>(null);

  if (projects.length === 0) {
    return (
      <div className="text-content-muted text-center py-10">
        <p className="text-lg">No work recorded yet today.</p>
        <p className="text-sm mt-1">Start a session to begin tracking.</p>
      </div>
    );
  }

  const toggleProject = (id: string) => {
    setExpandedProjects((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-3">
      {projects.map((project, idx) => {
        const isProjectExpanded = expandedProjects.has(project.id);
        const colorClass = getProjectColor(idx);
        
        const projSessions = sessions
          .filter(s => s.projectId === project.id && s.endTime != null)
          .sort((a, b) => b.startTime - a.startTime);
        const projectSessionCount = projSessions.length;
        const projectTotalDuration = projSessions.reduce((acc, s) => acc + s.duration, 0);

        return (
          <div key={project.id} className="bg-surface-panel/60 border border-border-panel/50 rounded-xl overflow-hidden">
            {/* Project header row */}
            <div
              className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-slate-300 dark:hover:bg-slate-700/40 transition-colors group"
              onClick={() => toggleProject(project.id)}
            >
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${colorClass}`}>
                {projectSessionCount}
              </span>
              <span className="flex-1 font-medium text-content-main text-lg flex items-center gap-2">
                {project.name}
                <button 
                  onClick={(e) => { e.stopPropagation(); setRenamingProject(project); }}
                  className="opacity-0 group-hover:opacity-100 p-1 text-content-muted hover:text-indigo-700 dark:text-indigo-400 transition-all"
                >
                  <Edit2 size={14} />
                </button>
              </span>
              <span className="font-mono text-indigo-700 dark:text-indigo-400 font-medium min-w-[4rem] text-right">
                {formatDurationHuman(projectTotalDuration)}
              </span>
              {isProjectExpanded
                ? <ChevronDown size={18} className="text-content-muted flex-shrink-0" />
                : <ChevronRight size={18} className="text-content-muted flex-shrink-0" />}
            </div>

            {/* Expanded Sessions List */}
            {isProjectExpanded && (
              <div className="border-t border-border-panel/50 bg-surface-panel/40 py-1 divide-y divide-slate-200 dark:divide-slate-800/50 shadow-inner">
                {projSessions.length === 0 && (
                  <div className="px-5 py-3 text-sm text-content-muted">No completed sessions today.</div>
                )}
                
                {projSessions.map((session) => (
                  <div key={session.id} className="px-6 py-2.5 hover:bg-surface-panel/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-content-muted min-w-[3.5rem]">
                        {formatTime(session.startTime)}
                      </span>
                      
                      <span 
                        className="flex-1 text-sm text-content-muted truncate cursor-pointer hover:text-indigo-700 dark:text-indigo-400 transition-colors" 
                        onClick={() => onSelectSession(session)}
                        title="Click to view details"
                      >
                        {session.description}
                      </span>

                      <span className="text-xs font-mono text-content-muted">
                        {formatDurationHuman(session.duration)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
      
      {renamingProject && (
        <ProjectSettingsModal
          project={renamingProject}
          onClose={() => setRenamingProject(null)}
          onSaved={() => {
            setRenamingProject(null);
            onRefresh();
          }}
        />
      )}
    </div>
  );
}
