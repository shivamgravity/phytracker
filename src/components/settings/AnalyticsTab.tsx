import { useState, useEffect, useMemo } from 'react';
import { BarChart3, Layers, Focus, Calendar, Crown, Lock, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { Tooltip } from '../Tooltip';
import { WorkSession, Project } from '../../data/types';
import { SessionRepo } from '../../data/sessionRepository';
import { ProjectRepo } from '../../data/projectRepository';
import { formatDurationHuman } from '../../utils/time';
import { WeeklyInsights } from '../WeeklyInsights';

export function AnalyticsTab() {
  const [sessions, setSessions] = useState<WorkSession[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    async function loadLifetimeData() {
      const allSessions = await SessionRepo.getAll();
      const allProjects = await ProjectRepo.getAll();
      setSessions(allSessions.filter(s => s.endTime != null));
      setProjects(allProjects);
    }
    loadLifetimeData();
  }, []);

  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [heatmapFilter, setHeatmapFilter] = useState<string | number>('Current');

  const stats = useMemo(() => {
    if (sessions.length === 0) return null;

    let totalMs = 0;
    const projectTimes: Record<string, number> = {};
    const projectLifecycles: Record<string, { first: number, last: number, duration: number }> = {};
    const projectMonthTimes: Record<string, Record<string, number>> = {};
    const dailyTimes: Record<string, number> = {};

    let deepWorkMs = 0;
    let shallowWorkMs = 0;
    let deepSessions = 0;
    let shallowSessions = 0;

    const MS_PER_MINUTE = 60 * 1000;

    let globalFirst = Infinity;
    let globalLast = 0;
    const yearsSet = new Set<number>();

    sessions.forEach(s => {
      totalMs += s.duration;
      
      const d = new Date(s.startTime);
      yearsSet.add(d.getFullYear());

      // Daily map for heatmap
      const logicalD = new Date(s.startTime);
      logicalD.setHours(logicalD.getHours() - 4);
      const dateKey = `${logicalD.getFullYear()}-${logicalD.getMonth()}-${logicalD.getDate()}`;
      dailyTimes[dateKey] = (dailyTimes[dateKey] || 0) + s.duration;

      // Project Lifecycles & Monthly Times
      if (s.projectId) {
        projectTimes[s.projectId] = (projectTimes[s.projectId] || 0) + s.duration;
        
        const monthKey = `${d.getFullYear()}-${d.getMonth()}`;
        if (!projectMonthTimes[s.projectId]) projectMonthTimes[s.projectId] = {};
        projectMonthTimes[s.projectId][monthKey] = (projectMonthTimes[s.projectId][monthKey] || 0) + s.duration;
        
        if (!projectLifecycles[s.projectId]) {
          projectLifecycles[s.projectId] = { first: s.startTime, last: s.endTime!, duration: 0 };
        }
        projectLifecycles[s.projectId].first = Math.min(projectLifecycles[s.projectId].first, s.startTime);
        projectLifecycles[s.projectId].last = Math.max(projectLifecycles[s.projectId].last, s.endTime!);
        projectLifecycles[s.projectId].duration += s.duration;
      }

      // Deep vs Shallow
      if (s.duration >= 45 * MS_PER_MINUTE) {
        deepWorkMs += s.duration;
        deepSessions++;
      } else if (s.duration <= 15 * MS_PER_MINUTE) {
        shallowWorkMs += s.duration;
        shallowSessions++;
      }

      globalFirst = Math.min(globalFirst, s.startTime);
      globalLast = Math.max(globalLast, s.endTime!);
    });

    const availableYears = Array.from(yearsSet).sort((a, b) => b - a);
    if (availableYears.length === 0) availableYears.push(new Date().getFullYear());

    // Top Project
    let topProjectId = null;
    let maxTime = 0;
    for (const [id, time] of Object.entries(projectTimes)) {
      if (time > maxTime) {
        maxTime = time;
        topProjectId = id;
      }
    }
    const topProject = projects.find(p => p.id === topProjectId);

    // Heatmap calculation (LeetCode style: grouped by month)
    const today = new Date();
    today.setHours(today.getHours() - 4);
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();
    const heatmapMonths = [];
    const heatmapOptions = ['Current', ...availableYears];
    
    if (heatmapFilter === 'Current') {
      const oneYearAgo = new Date(currentYear - 1, currentMonth, today.getDate());
      for (let i = 12; i >= 0; i--) {
        const targetMonth = new Date(currentYear, currentMonth - i, 1);
        const year = targetMonth.getFullYear();
        const month = targetMonth.getMonth();
        
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const firstDayOfWeek = targetMonth.getDay();
        
        let monthCols = [];
        let currentCol = [];
        
        for(let empty = 0; empty < firstDayOfWeek; empty++) currentCol.push(null);
        
        for (let day = 1; day <= daysInMonth; day++) {
            const d = new Date(year, month, day);
            const isFuture = d > today;
            const isTooOld = d < oneYearAgo;

            if (isFuture || isTooOld) currentCol.push(null);
            else {
               const k = `${year}-${month}-${day}`;
               currentCol.push({ date: d, duration: dailyTimes[k] || 0 });
            }
            if (currentCol.length === 7) { monthCols.push(currentCol); currentCol = []; }
        }
        
        if (currentCol.length > 0) {
            while(currentCol.length < 7) currentCol.push(null);
            monthCols.push(currentCol);
        }
        
        monthCols = monthCols.filter(col => col.some(cell => cell !== null));
        if (monthCols.length > 0) {
            heatmapMonths.push({
                label: targetMonth.toLocaleString('en-US', { month: 'short' }),
                cols: monthCols
            });
        }
      }
    } else {
      const targetYear = heatmapFilter as number;
      for (let month = 0; month < 12; month++) {
        const daysInMonth = new Date(targetYear, month + 1, 0).getDate();
        const firstDayOfWeek = new Date(targetYear, month, 1).getDay();
        
        let monthCols = [];
        let currentCol = [];
        
        for(let empty = 0; empty < firstDayOfWeek; empty++) currentCol.push(null);
        
        for (let day = 1; day <= daysInMonth; day++) {
            const d = new Date(targetYear, month, day);
            const k = `${targetYear}-${month}-${day}`;
            currentCol.push({ date: d, duration: dailyTimes[k] || 0 });
            
            if (currentCol.length === 7) { monthCols.push(currentCol); currentCol = []; }
        }
        
        if (currentCol.length > 0) {
            while(currentCol.length < 7) currentCol.push(null);
            monthCols.push(currentCol);
        }
        
        monthCols = monthCols.filter(col => col.some(cell => cell !== null));
        if (monthCols.length > 0) {
            heatmapMonths.push({
                label: new Date(targetYear, month, 1).toLocaleString('en-US', { month: 'short' }),
                cols: monthCols
            });
        }
      }
    }

    // Yearly Project Matrix
    const top5Projects = Object.entries(projectLifecycles)
      .map(([id, data]) => ({ id, name: projects.find(p => p.id === id)?.name || 'Unknown', ...data }))
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 5);

    const projectMatrix = top5Projects.map(proj => {
       const monthlyTime = new Array(12).fill(0);
       let maxMonthTime = 0;
       for (let m = 0; m < 12; m++) {
          const time = projectMonthTimes[proj.id]?.[`${selectedYear}-${m}`] || 0;
          monthlyTime[m] = time;
          if (time > maxMonthTime) maxMonthTime = time;
       }
       return { ...proj, monthlyTime, maxMonthTime };
    });

    return {
      totalMs,
      totalSessions: sessions.length,
      topProject,
      deepWorkMs,
      shallowWorkMs,
      deepSessions,
      shallowSessions,
      heatmapMonths,
      heatmapOptions,
      projectMatrix,
      availableYears,
      globalFirst,
      globalLast
    };
  }, [sessions, projects, selectedYear, heatmapFilter]);

  if (!stats) {
    return <div className="text-sm text-content-muted">Loading analytics...</div>;
  }

  // Helper for heatmap colors
  const getLevel = (durationMs: number) => {
    const hours = durationMs / (1000 * 60 * 60);
    if (hours === 0) return 'bg-slate-200 dark:bg-slate-800/80';
    if (hours < 1) return 'bg-indigo-300 dark:bg-indigo-900/60';
    if (hours < 3) return 'bg-indigo-400 dark:bg-indigo-700/70';
    if (hours < 6) return 'bg-indigo-500 dark:bg-indigo-500/90';
    return 'bg-indigo-600 dark:bg-indigo-400';
  };

  const totalClassifiedMs = stats.deepWorkMs + stats.shallowWorkMs + (stats.totalMs - stats.deepWorkMs - stats.shallowWorkMs);
  const deepPct = Math.round((stats.deepWorkMs / Math.max(totalClassifiedMs, 1)) * 100);
  const shallowPct = Math.round((stats.shallowWorkMs / Math.max(totalClassifiedMs, 1)) * 100);
  const mediumPct = 100 - deepPct - shallowPct;

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-300 pb-10">
      
      {/* 1. Lifetime Summaries */}
      <div className="shrink-0">
        <h4 className="text-sm font-medium text-content-muted mb-3 flex items-center gap-2">
          <BarChart3 size={16} /> Lifetime Overview
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-surface-app border border-border-panel rounded-xl p-3">
            <div className="text-2xl font-semibold text-content-main">{formatDurationHuman(stats.totalMs)}</div>
            <div className="text-xs text-content-muted mt-1">Total Tracked Time</div>
          </div>
          <div className="bg-surface-app border border-border-panel rounded-xl p-3">
            <div className="text-2xl font-semibold text-content-main">{stats.totalSessions}</div>
            <div className="text-xs text-content-muted mt-1">Total Tasks Completed</div>
          </div>
          <div className="col-span-2 bg-surface-app border border-border-panel rounded-xl p-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-content-main truncate">
                {stats.topProject ? stats.topProject.name : 'No data yet'}
              </div>
              <div className="text-xs text-content-muted mt-1">Most Active Project</div>
            </div>
            <Crown size={24} className="text-amber-500 opacity-50" />
          </div>
        </div>
      </div>

      <WeeklyInsights allSessions={sessions} allProjects={projects} />

      {/* 2. 365-Day Heatmap */}
      <div>
        <div className="flex justify-between items-end mb-3">
          <h4 className="text-sm font-medium text-content-muted flex items-center gap-2">
            <Calendar size={16} /> Activity History
          </h4>
          <div className="flex items-center gap-1 bg-surface-app border border-border-panel rounded-lg p-0.5 shadow-sm">
            <button 
              onClick={() => {
                const idx = stats.heatmapOptions.indexOf(heatmapFilter as string);
                if (idx < stats.heatmapOptions.length - 1) setHeatmapFilter(stats.heatmapOptions[idx + 1]);
              }}
              disabled={stats.heatmapOptions.indexOf(heatmapFilter as string) >= stats.heatmapOptions.length - 1}
              className="p-1 rounded-md text-content-muted hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-content-main disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-content-muted transition-colors cursor-pointer disabled:cursor-default"
            >
              <ChevronLeft size={16} />
            </button>
            
            <div className="text-xs font-bold text-content-main w-14 text-center select-none">
              {heatmapFilter}
            </div>

            <button 
              onClick={() => {
                const idx = stats.heatmapOptions.indexOf(heatmapFilter as string);
                if (idx > 0) setHeatmapFilter(stats.heatmapOptions[idx - 1]);
              }}
              disabled={stats.heatmapOptions.indexOf(heatmapFilter as string) <= 0}
              className="p-1 rounded-md text-content-muted hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-content-main disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-content-muted transition-colors cursor-pointer disabled:cursor-default"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
        <div className="bg-surface-app border border-border-panel rounded-xl p-5 overflow-x-auto custom-scrollbar md:overflow-x-visible">
           <div className="flex w-full">
             <div className="flex gap-2 min-w-max mx-auto after:content-[''] after:w-5 after:shrink-0 md:after:hidden">
               {stats.heatmapMonths.map((m, mIdx) => (
                 <div key={mIdx} className="flex flex-col">
                   <div className="flex gap-[2px]">
                     {m.cols.map((col, cIdx) => (
                       <div key={cIdx} className="flex flex-col gap-[2px]">
                         {col.map((cell, rIdx) => {
                           if (!cell) {
                             return <div key={rIdx} className="w-2 h-2" />;
                           }
                           
                           const dateStr = cell.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                           const durationStr = cell.duration > 0 ? formatDurationHuman(cell.duration) : 'No activity';
                           
                           return (
                             <Tooltip 
                               key={rIdx} 
                               content={`${durationStr} on ${dateStr}`}
                               delay={0}
                               className="flex"
                             >
                               <div 
                                 className={`w-2 h-2 rounded-[2px] transition-all hover:ring-1 hover:ring-slate-400 dark:hover:ring-slate-500 z-10 ${getLevel(cell.duration)}`}
                               />
                             </Tooltip>
                           );
                         })}
                       </div>
                     ))}
                   </div>
                   <div className="text-[10px] text-content-muted font-medium mt-1.5 text-center w-full">
                     {m.label}
                   </div>
                 </div>
               ))}
             </div>
           </div>
        </div>
      </div>

      {/* 3. Deep vs Shallow Work */}
      <div>
        <h4 className="text-sm font-medium text-content-muted mb-3 flex items-center gap-2">
          <Focus size={16} /> Work Depth
        </h4>
        <div className="bg-surface-app border border-border-panel rounded-xl p-4">
          <p className="text-xs text-content-muted mb-4">
            Sessions over 45 minutes are <b>Deep Work</b>. Under 15 minutes are <b>Shallow</b>.
          </p>
          <div className="flex h-6 w-full rounded-md overflow-hidden mb-3">
             <Tooltip content="Deep Work" className="h-full transition-all" style={{ width: `${deepPct}%` }}>
               <div className="w-full h-full bg-indigo-500" />
             </Tooltip>
             <Tooltip content="Medium" className="h-full transition-all" style={{ width: `${mediumPct}%` }}>
               <div className="w-full h-full bg-slate-300 dark:bg-slate-600" />
             </Tooltip>
             <Tooltip content="Shallow" className="h-full transition-all" style={{ width: `${shallowPct}%` }}>
               <div className="w-full h-full bg-amber-400" />
             </Tooltip>
          </div>
          <div className="flex justify-between text-xs font-medium">
             <div className="text-indigo-600 dark:text-indigo-400">Deep ({deepPct}%)</div>
             <div className="text-slate-500">Medium ({mediumPct}%)</div>
             <div className="text-amber-600 dark:text-amber-400">Shallow ({shallowPct}%)</div>
          </div>
        </div>
      </div>

      {/* 4. Yearly Project Matrix */}
      <div>
        <div className="flex justify-between items-end mb-3">
          <h4 className="text-sm font-medium text-content-muted flex items-center gap-2">
            <Layers size={16} /> Yearly Project Matrix
          </h4>
          <div className="flex items-center gap-1 bg-surface-app border border-border-panel rounded-lg p-0.5 shadow-sm">
            <button 
              onClick={() => {
                const idx = stats.availableYears.indexOf(selectedYear);
                if (idx < stats.availableYears.length - 1) setSelectedYear(stats.availableYears[idx + 1]);
              }}
              disabled={stats.availableYears.indexOf(selectedYear) >= stats.availableYears.length - 1}
              className="p-1 rounded-md text-content-muted hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-content-main disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-content-muted transition-colors cursor-pointer disabled:cursor-default"
            >
              <ChevronLeft size={16} />
            </button>
            
            <div className="text-xs font-bold text-content-main w-10 text-center select-none">
              {selectedYear}
            </div>

            <button 
              onClick={() => {
                const idx = stats.availableYears.indexOf(selectedYear);
                if (idx > 0) setSelectedYear(stats.availableYears[idx - 1]);
              }}
              disabled={stats.availableYears.indexOf(selectedYear) <= 0}
              className="p-1 rounded-md text-content-muted hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-content-main disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-content-muted transition-colors cursor-pointer disabled:cursor-default"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
        <div className="bg-surface-app border border-border-panel rounded-xl p-5 overflow-x-auto custom-scrollbar">
           <div className="flex flex-col gap-[2px] min-w-max pb-1">
             {/* Header Row: Month Names */}
             <div className="flex items-center gap-4 text-[10px] uppercase font-semibold text-content-muted mb-2 px-2">
               <div className="w-32 shrink-0"></div>
               <div className="flex gap-[3px]">
                 {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(m => (
                   <div key={m} className="w-7 text-center">{m}</div>
                 ))}
               </div>
               <div className="ml-2 flex flex-1 justify-end pr-1">Total</div>
             </div>

             {/* Matrix Rows */}
             {stats.projectMatrix.map((proj) => {
               const baseColor = 'bg-indigo-500';

               return (
                 <div key={proj.id} className="group flex items-center gap-4 px-2 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                   {/* Project Name */}
                   <div className="w-32 shrink-0 flex flex-col justify-center">
                     <Tooltip content={proj.name} position="top" className="flex justify-start">
                       <div className="text-sm font-medium text-content-main truncate pr-2 transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                         {proj.name}
                       </div>
                     </Tooltip>
                   </div>

                   {/* 12 Months Grid */}
                   <div className="flex gap-[3px]">
                     {proj.monthlyTime.map((ms, mIdx) => {
                        if (ms === 0) {
                           return <div key={mIdx} className="w-7 h-7 rounded-[4px] bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700/50 transition-colors group-hover:border-slate-300 dark:group-hover:border-slate-600" />;
                        }
                        
                        // Calculate opacity based on maxMonthTime (min 30%, max 100%)
                        let opacityClass = 'opacity-30';
                        const pct = ms / Math.max(proj.maxMonthTime, 1);
                        if (pct > 0.8) opacityClass = 'opacity-100';
                        else if (pct > 0.5) opacityClass = 'opacity-80';
                        else if (pct > 0.2) opacityClass = 'opacity-50';

                        const durationStr = formatDurationHuman(ms);
                        
                        return (
                          <Tooltip 
                            key={mIdx}
                            content={`${durationStr} in ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][mIdx]} ${selectedYear}`}
                            delay={0}
                          >
                             <div className={`w-7 h-7 rounded-[4px] ${baseColor} ${opacityClass} hover:ring-2 hover:ring-offset-1 hover:ring-slate-400 dark:hover:ring-offset-slate-900 transition-all cursor-crosshair`} />
                          </Tooltip>
                        );
                     })}
                   </div>

                   {/* Total Time */}
                   <div className="ml-2 flex items-center flex-1 justify-end">
                     <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 px-2 py-1 rounded-md whitespace-nowrap">
                       <Clock size={10} />
                       {formatDurationHuman(proj.duration)}
                     </span>
                   </div>
                 </div>
               );
             })}
             {stats.projectMatrix.length === 0 && <div className="text-xs text-content-muted pt-4 px-2">No projects yet.</div>}
           </div>
        </div>
      </div>

      <div className="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-300 dark:border-indigo-500/20 rounded-xl p-4 relative overflow-hidden shrink-0 mt-4">
         <div className="absolute top-0 right-0 p-3 opacity-20">
           <Lock size={48} className="text-indigo-700 dark:text-indigo-400" />
         </div>
         <h4 className="text-sm font-semibold text-indigo-700 dark:text-indigo-300 mb-1 flex items-center gap-2">
           Pro Features
         </h4>
         <p className="text-xs text-indigo-700 dark:text-indigo-200/70 mb-4 max-w-[80%]">
           Cloud sync, multi-device tracking, and unlimited history are available in PhyTracker Pro.
         </p>
      </div>
    </div>
  );
}
