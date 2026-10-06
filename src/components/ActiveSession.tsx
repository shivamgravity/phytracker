import { Tooltip } from './Tooltip';
import { useEffect, useState } from 'react';
import { WorkSession } from '../data/types';
import { formatDuration } from '../utils/time';
import { Square } from 'lucide-react';

export function ActiveSession({ session, onStop }: { session: WorkSession; onStop: () => void }) {
  const [elapsed, setElapsed] = useState(Date.now() - session.startTime);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(Date.now() - session.startTime);
    }, 1000);
    return () => clearInterval(interval);
  }, [session.startTime]);

  return (
    <div className="bg-white dark:bg-slate-900 border border-indigo-500/30 rounded-full p-2 pl-4 sm:pl-6 flex items-center justify-between shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)] ring-4 ring-indigo-500/10 transition-all">
      <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0 pr-2">
        {/* Pulsing indicator */}
        <div className="relative flex h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 sm:h-3 sm:w-3 bg-rose-500"></span>
        </div>
        
        {/* Task Info & Timer */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 flex-1 min-w-0">
           <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate flex-1 leading-tight sm:leading-normal" title={session.description}>
             {session.description}
           </span>
           <span className="text-lg sm:text-xl font-mono font-bold text-indigo-600 dark:text-indigo-400 tabular-nums shrink-0 leading-tight sm:leading-normal tracking-wide">
             {formatDuration(elapsed)}
           </span>
        </div>
      </div>
      
      {/* Stop Button */}
      <Tooltip content="Stop Session" position="top">
        <button onClick={onStop} className="shrink-0 flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-rose-600 hover:bg-rose-500 text-white transition-all transform active:scale-95 shadow-md">
          <Square size={16} fill="currentColor" />
        </button>
      </Tooltip>
    </div>
  );
}
