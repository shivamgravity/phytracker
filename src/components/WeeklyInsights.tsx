import { useMemo, useState } from 'react';
import { Project, WorkSession } from '../data/types';
import { Tooltip } from './Tooltip';
import { ChevronLeft, ChevronRight, BarChart2 } from 'lucide-react';

interface Props {
  allSessions: WorkSession[];
  allProjects: Project[];
}

import { DailyBreakdownModal, DayData } from './DailyBreakdownModal';

export function WeeklyInsights({ allSessions, allProjects }: Props) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState<DayData | null>(null);

  const { days, maxTotalDuration, weekLabel } = useMemo(() => {
    const now = new Date();
    const current4AM = new Date(now);
    if (now.getHours() < 4) {
      current4AM.setDate(current4AM.getDate() - 1);
    }
    current4AM.setHours(4, 0, 0, 0);
    
    // Apply offset
    current4AM.setDate(current4AM.getDate() - (weekOffset * 7));

    const msPerDay = 24 * 60 * 60 * 1000;
    const daysData: DayData[] = [];

    // Initialize 7 days
    for (let i = 6; i >= 0; i--) {
      const dayStart = new Date(current4AM.getTime() - i * msPerDay);
      
      let label = dayStart.toLocaleDateString('en-US', { weekday: 'short' });
      if (weekOffset === 0 && i === 0) {
        label = 'Today';
      }
      
      daysData.push({
        date: dayStart,
        label,
        sessions: [],
        totalDuration: 0,
        projectDurations: {},
      });
    }

    const completedSessions = allSessions.filter(s => s.endTime != null);

    completedSessions.forEach(session => {
      const dayIndex = daysData.findIndex(
        d => session.startTime >= d.date.getTime() && session.startTime < d.date.getTime() + msPerDay
      );

      if (dayIndex !== -1) {
        const d = daysData[dayIndex];
        d.sessions.push(session);
        d.totalDuration += session.duration;

        if (session.projectId) {
          d.projectDurations[session.projectId] = (d.projectDurations[session.projectId] || 0) + session.duration;
        }
      }
    });

    const maxTotal = Math.max(...daysData.map(d => d.totalDuration), 1);

    // Create week label
    const startDate = daysData[0].date;
    const endDate = daysData[6].date;
    const startStr = startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endStr = endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const weekLabelStr = weekOffset === 0 ? 'This Week' : `${startStr} - ${endStr}`;

    return { 
      days: daysData, 
      maxTotalDuration: maxTotal,
      weekLabel: weekLabelStr
    };
  }, [allSessions, weekOffset]);


  return (
    <div className="flex flex-col gap-3 animate-in fade-in duration-300">
      <div className="flex justify-between items-end mb-1">
        <h4 className="text-sm font-medium text-content-muted flex items-center gap-2">
          <BarChart2 size={16} /> Weekly Insights
        </h4>
        <div className="flex items-center gap-1 bg-surface-app border border-border-panel rounded-lg p-0.5 shadow-sm">
          <button 
            onClick={() => setWeekOffset(prev => prev + 1)}
            className="p-1 rounded-md text-content-muted hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-content-main transition-colors cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          
          <div className="text-[10px] font-bold text-content-main w-24 text-center select-none truncate">
            {weekLabel}
          </div>

          <button 
            onClick={() => setWeekOffset(prev => Math.max(0, prev - 1))}
            disabled={weekOffset === 0}
            className="p-1 rounded-md text-content-muted hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-content-main disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-content-muted transition-colors cursor-pointer disabled:cursor-default"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Stacked Bar Chart */}
      <div className="bg-surface-app border border-border-panel rounded-xl p-4 shadow-sm flex items-end justify-between h-32 gap-1.5 relative">
        {days.map((day, i) => {
          const heightPct = (day.totalDuration / maxTotalDuration) * 100;
          
          return (
            <div key={i} className="flex-1 flex flex-col justify-end items-center h-full relative">
              <div 
                className="w-full max-w-[20px] bg-slate-100 dark:bg-slate-800 rounded-sm flex flex-col justify-end overflow-hidden" 
                style={{ height: `${Math.max(heightPct, 5)}%` }}
              >
                {day.totalDuration > 0 && (
                  <Tooltip 
                    content={`${Math.round(day.totalDuration / (1000 * 60 * 60) * 10) / 10}h`}
                    delay={0}
                    position={i > 3 ? "left" : "right"}
                    className="w-full h-full transition-all cursor-pointer"
                  >
                    <div 
                      className="w-full h-full bg-indigo-500 hover:bg-indigo-600 dark:bg-indigo-400 dark:hover:bg-indigo-300 transition-colors"
                      onClick={() => setSelectedDay(day)}
                    />
                  </Tooltip>
                )}
              </div>
              <div className="flex flex-col items-center mt-2">
                <div className="text-[10px] text-content-muted font-medium">
                  {day.label.slice(0, 3)}
                </div>
                {day.totalDuration > 0 && (
                  <div className="text-[9px] text-content-muted opacity-70 leading-none mt-0.5">
                    {Math.round(day.totalDuration / (1000 * 60 * 60) * 10) / 10}h
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      {selectedDay && (
        <DailyBreakdownModal
          day={selectedDay}
          allProjects={allProjects}
          onClose={() => setSelectedDay(null)}
        />
      )}
    </div>
  );
}
