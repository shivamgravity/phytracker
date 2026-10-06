import { Project, WorkSession } from '../data/types';
import { formatDurationHuman } from '../utils/time';
import { Clock, Layers, Zap, BarChart3 } from 'lucide-react';
import { CopyReceiptButton } from './CopyReceiptButton';

import { format, isToday } from 'date-fns';

interface Props {
  projects: Project[];
  sessions: WorkSession[];
  activeSession?: { startTime: number; description: string } | null;
  date?: Date | null;
}

export function Statistics({ projects, sessions, date }: Props) {
  const completedSessions = sessions.filter((s) => s.endTime != null);
  const totalDuration = sessions.reduce((acc, s) => acc + s.duration, 0);
  const totalSessions = completedSessions.length;
  const totalProjects = projects.length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <BarChart3 className="text-indigo-600 dark:text-indigo-400" size={18} />
          {!date || isToday(date) ? 'Today' : format(date, 'MMM d, yyyy')}
        </h3>
        <CopyReceiptButton sessions={sessions} projects={projects} />
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        {/* Total Time Card */}
        <div className="col-span-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-4 text-white shadow-md relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
             <Clock size={80} />
          </div>
          <div className="relative z-10">
            <div className="text-indigo-100 text-xs font-semibold uppercase tracking-wider mb-1">Total Time</div>
            <div className="text-3xl font-mono font-bold">{formatDurationHuman(totalDuration)}</div>
          </div>
        </div>

        {/* Sessions Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col items-center justify-center">
          <Zap size={20} className="text-emerald-500 mb-2" />
          <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{totalSessions}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">Tasks</div>
        </div>

        {/* Projects Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col items-center justify-center">
          <Layers size={20} className="text-amber-500 mb-2" />
          <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{totalProjects}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">Projects</div>
        </div>
      </div>

    </div>
  );
}
