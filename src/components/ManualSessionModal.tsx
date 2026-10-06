import { useState } from 'react';
import { WorkSession } from '../data/types';
import { X, Clock, AlertCircle } from 'lucide-react';
import { getLogicalDate, isSameDay } from '../utils/time';
import { TimeSelect } from './TimeSelect';

interface Props {
  date: Date;
  sessions: WorkSession[];
  onClose: () => void;
  onSave: (description: string, startTime: number, durationMs: number) => void;
}

export function ManualSessionModal({ date, sessions, onClose, onSave }: Props) {
  const [description, setDescription] = useState('');
  
  const now = new Date();
  const isToday = isSameDay(date, getLogicalDate(now));
  
  if (isToday) {
    // Round current time to nearest 15 mins
    const m = now.getMinutes();
    const roundedM = Math.round(m / 15) * 15;
    now.setMinutes(roundedM, 0, 0);
  }
  const initialStart = isToday ? now : new Date(date.setHours(9, 0, 0, 0));
  const formatTime = (d: Date) => `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;

  const [timeStr, setTimeStr] = useState(formatTime(initialStart));
  const [durationStr, setDurationStr] = useState('30');
  const [endTimeStr, setEndTimeStr] = useState(formatTime(new Date(initialStart.getTime() + 30 * 60000)));
  const [error, setError] = useState<string | null>(null);

  // Generate 15-minute intervals for the dropdowns
  const timeOptions = Array.from({ length: 24 * 4 }).map((_, i) => {
    const h = Math.floor(i / 4);
    const m = (i % 4) * 15;
    const hh = h.toString().padStart(2, '0');
    const mm = m.toString().padStart(2, '0');
    const isPM = h >= 12;
    const displayH = h % 12 || 12;
    return {
      value: `${hh}:${mm}`,
      label: `${displayH}:${mm} ${isPM ? 'PM' : 'AM'}`
    };
  });

  const parseTimeStr = (tStr: string) => {
    const [h, m] = tStr.split(':').map(Number);
    if (isNaN(h) || isNaN(m)) return null;
    const d = new Date(date);
    d.setHours(h, m, 0, 0);
    return d.getTime();
  };

  const handleStartChange = (val: string) => {
    setTimeStr(val);
    const start = parseTimeStr(val);
    if (start) {
      const dur = parseInt(durationStr) || 30;
      setEndTimeStr(formatTime(new Date(start + dur * 60000)));
    }
  };

  const handleEndChange = (val: string) => {
    setEndTimeStr(val);
    const start = parseTimeStr(timeStr);
    let end = parseTimeStr(val);
    if (start && end) {
      if (end < start) end += 24 * 60 * 60 * 1000;
      setDurationStr(Math.max(1, Math.round((end - start) / 60000)).toString());
    }
  };

  const handleDurChange = (val: string) => {
    setDurationStr(val);
    const dur = parseInt(val);
    if (!isNaN(dur) && dur > 0) {
      const start = parseTimeStr(timeStr);
      if (start) {
        setEndTimeStr(formatTime(new Date(start + dur * 60000)));
      }
    }
  };

  const handleSave = () => {
    setError(null);
    if (!description.trim()) {
      setError('Please enter a description');
      return;
    }

    const start = parseTimeStr(timeStr);
    let end = parseTimeStr(endTimeStr);
    
    if (!start || !end) {
      setError('Invalid time format');
      return;
    }

    if (end < start) {
       end += 24 * 60 * 60 * 1000;
    }

    const durationMs = end - start;
    if (durationMs <= 0) {
      setError('End time must be after start time');
      return;
    }

    if (end > Date.now()) {
      setError('Task cannot end in the future');
      return;
    }

    // Check for overlaps
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);
    
    // Filter sessions to only those on this day
    const daySessions = sessions.filter(s => 
      s.endTime && 
      (s.startTime >= dayStart.getTime() && s.startTime <= dayEnd.getTime())
    );

    const hasOverlap = daySessions.some(s => {
      if (!s.endTime) return false;
      // Overlap condition: start1 < end2 AND end1 > start2
      return start < s.endTime && end > s.startTime;
    });

    if (hasOverlap) {
      setError('This task overlaps with an existing task. Please adjust the time.');
      return;
    }

    onSave(description.trim(), start, durationMs);
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-surface-panel border border-border-panel rounded-xl shadow-2xl p-6 w-full max-w-sm mx-4 animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-content-main flex items-center gap-2">
            <Clock size={18} className="text-indigo-700 dark:text-indigo-400" /> Add Manual Task
          </h3>
          <button onClick={onClose} className="text-content-muted hover:text-content-main transition-colors">
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-2 text-red-400 text-sm">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <p className="leading-tight">{error}</p>
          </div>
        )}

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-content-muted mb-1">What did you work on?</label>
            <input 
              type="text" 
              autoFocus
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full bg-surface-panel text-content-main border border-slate-400 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
              placeholder="e.g. Brainstorming session"
            />
          </div>
          
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-[11px] uppercase tracking-wider font-medium text-content-muted mb-1">Start Time</label>
              <TimeSelect 
                value={timeStr}
                options={timeOptions}
                onChange={handleStartChange}
              />
            </div>
            <div className="flex-1">
              <label className="block text-[11px] uppercase tracking-wider font-medium text-content-muted mb-1">End Time</label>
              <TimeSelect 
                value={endTimeStr}
                options={timeOptions}
                onChange={handleEndChange}
              />
            </div>
            <div className="flex-1">
              <label className="block text-[11px] uppercase tracking-wider font-medium text-content-muted mb-1">Duration (m)</label>
              <input 
                type="number" 
                min="1"
                value={durationStr}
                onChange={e => handleDurChange(e.target.value)}
                className="w-full bg-surface-panel text-content-main border border-slate-400 dark:border-slate-600 rounded-lg px-2 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none block"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-content-muted hover:text-content-main hover:bg-surface-panel rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="px-5 py-2 text-sm font-medium bg-btn-primary-bg hover:bg-btn-primary-hover text-btn-primary-text rounded-lg transition-colors"
          >
            Add Task
          </button>
        </div>
      </div>
    </div>
  );
}
