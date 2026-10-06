import { Project, WorkSession } from '../data/types';
import { X, Clock, Layers, Zap } from 'lucide-react';
import { useMemo } from 'react';

export interface DayData {
  date: Date;
  label: string;
  sessions: WorkSession[];
  totalDuration: number;
  projectDurations: Record<string, number>;
}

interface Props {
  day: DayData;
  allProjects: Project[];
  onClose: () => void;
}

export function DailyBreakdownModal({ day, allProjects, onClose }: Props) {
  const { totalDuration, projectDurations, sessions } = day;

  // Calculate formatted date
  const dateStr = day.date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  const totalHours = Math.round(totalDuration / (1000 * 60 * 60) * 10) / 10;
  
  // Calculate Deep Work (sessions >= 45 minutes)
  const deepWorkSessions = sessions.filter(s => s.duration >= 45 * 60 * 1000);
  const deepWorkDuration = deepWorkSessions.reduce((acc, s) => acc + s.duration, 0);
  const deepWorkHours = Math.round(deepWorkDuration / (1000 * 60 * 60) * 10) / 10;

  // Sorted projects by duration
  const sortedProjects = useMemo(() => {
    return Object.entries(projectDurations)
      .map(([projectId, duration]) => {
        const project = allProjects.find(p => p.id === projectId);
        return {
          id: projectId,
          name: project ? project.name : 'Unknown Project',
          duration,
          percentage: totalDuration > 0 ? (duration / totalDuration) * 100 : 0
        };
      })
      .sort((a, b) => b.duration - a.duration);
  }, [projectDurations, allProjects, totalDuration]);

  const formatDuration = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-surface-panel border border-border-panel shadow-2xl rounded-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-border-panel flex justify-between items-center bg-surface-panel sticky top-0 z-10">
          <div>
            <h3 className="font-semibold text-content-main text-lg">{dateStr}</h3>
            <p className="text-xs text-content-muted">Daily Breakdown</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-content-muted hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-content-main transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-5 overflow-y-auto">
          
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-surface-app border border-border-panel p-3 rounded-xl flex flex-col items-center justify-center text-center">
              <Clock size={16} className="text-indigo-500 mb-1" />
              <div className="text-lg font-bold text-content-main">{totalHours}h</div>
              <div className="text-[10px] text-content-muted uppercase tracking-wider font-medium">Total Time</div>
            </div>
            <div className="bg-surface-app border border-border-panel p-3 rounded-xl flex flex-col items-center justify-center text-center">
              <Layers size={16} className="text-emerald-500 mb-1" />
              <div className="text-lg font-bold text-content-main">{sessions.length}</div>
              <div className="text-[10px] text-content-muted uppercase tracking-wider font-medium">Sessions</div>
            </div>
            <div className="bg-surface-app border border-border-panel p-3 rounded-xl flex flex-col items-center justify-center text-center">
              <Zap size={16} className="text-amber-500 mb-1" />
              <div className="text-lg font-bold text-content-main">{deepWorkHours}h</div>
              <div className="text-[10px] text-content-muted uppercase tracking-wider font-medium">Deep Work</div>
            </div>
          </div>

          {/* Project Breakdown */}
          <div>
            <h4 className="text-sm font-semibold text-content-main mb-3">Projects Worked On</h4>
            
            {sortedProjects.length === 0 ? (
              <div className="text-center py-6 text-sm text-content-muted bg-surface-app border border-border-panel rounded-xl">
                No projects logged on this day.
              </div>
            ) : (
              <div className="space-y-3">
                {sortedProjects.map((proj) => (
                  <div key={proj.id} className="bg-surface-app border border-border-panel p-3 rounded-xl">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-sm text-content-main truncate pr-2">{proj.name}</span>
                      <span className="text-sm font-semibold text-content-main whitespace-nowrap">{formatDuration(proj.duration)}</span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className="bg-indigo-500 h-full rounded-full" 
                        style={{ width: `${proj.percentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-center mt-1.5">
                      <span className="text-[10px] text-content-muted">
                        {Math.round(proj.percentage)}% of daily total
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
