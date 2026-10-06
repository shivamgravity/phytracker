import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { getLogicalDate, isSameDay } from '../utils/time';
import { SessionRepo } from '../data/sessionRepository';

interface Props {
  selectedDate: Date | null;
  onSelectDate: (date: Date | null) => void;
}

export function CalendarSidebar({ selectedDate, onSelectDate }: Props) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [activeDates, setActiveDates] = useState<Set<string>>(new Set());

  // Load all sessions to find which days have activity
  useEffect(() => {
    async function loadActiveDates() {
      const allSessions = await SessionRepo.getAll();
      const datesWithWork = new Set<string>();
      
      for (const s of allSessions) {
         // Work day definition: subtract 4 hours so sessions from 12am-4am belong to previous day
         const workDay = new Date(s.startTime);
         workDay.setHours(workDay.getHours() - 4);
         const dateString = `${workDay.getFullYear()}-${workDay.getMonth()}-${workDay.getDate()}`;
         datesWithWork.add(dateString);
      }
      setActiveDates(datesWithWork);
    }
    loadActiveDates();
  }, [selectedDate]); // Re-run if we select a date (in case they edited a session)

  // Sync the displayed month if the selected date changes externally (or resets to today)
  useEffect(() => {
    if (selectedDate) {
      setCurrentMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
    } else {
      const today = getLogicalDate();
      setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    }
  }, [selectedDate]);

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  // Generate calendar grid
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  
  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(null); // empty padding
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i));
  }

  const isSelected = (d: Date) => {
    if (!selectedDate) {
      return isSameDay(d, getLogicalDate());
    }
    return isSameDay(d, selectedDate);
  };

  const isTodayDate = (d: Date) => {
    const today = getLogicalDate();
    return isSameDay(d, today);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-5">
         <div className="flex items-center gap-2">
           <CalendarIcon className="text-indigo-600 dark:text-indigo-400" size={18} />
           <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">History</h2>
         </div>
         <button 
           onClick={() => onSelectDate(null)}
           className={`text-xs font-semibold px-2.5 py-1 rounded-full transition-all ${!selectedDate ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
         >
           Today
         </button>
      </div>

      <div className="flex items-center justify-between mb-4">
        <button onClick={prevMonth} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <ChevronLeft size={18} />
        </button>
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </span>
        <button onClick={nextMonth} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-y-2 gap-x-1 text-center mb-2">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
          <div key={day} className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{day}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1 gap-x-1">
        {days.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} className="h-8" />;
          
          const dateString = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
          const hasActivity = activeDates.has(dateString);
          const isSel = isSelected(day);
          const isToday = isTodayDate(day);
          
          const isFuture = day > getLogicalDate();

          return (
            <div key={day.toISOString()} className="flex justify-center items-center h-8">
              <button
                disabled={isFuture && !isToday}
                onClick={() => onSelectDate(isToday ? null : day)}
                className={`
                  relative w-7 h-7 rounded-full text-xs flex items-center justify-center transition-all focus:outline-none
                  ${isSel ? 'bg-indigo-600 text-white font-bold shadow-md transform scale-110' : 
                    isToday ? 'border-2 border-indigo-600 text-indigo-700 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-900/30' :
                    isFuture ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed' :
                    'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white font-medium'}
                `}
              >
                {day.getDate()}
                {hasActivity && !isSel && !isToday && (
                  <div className="absolute -bottom-1 w-1 h-1 rounded-full bg-emerald-500 shadow-[0_0_4px_rgba(16,185,129,0.8)]" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
