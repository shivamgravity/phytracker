import { useState } from 'react';
import { ClipboardCopy, Check } from 'lucide-react';
import { Project, WorkSession } from '../data/types';
import { formatDurationHuman } from '../utils/time';

interface Props {
  sessions: WorkSession[];
  projects: Project[];
}

export function CopyReceiptButton({ sessions, projects }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const completedSessions = sessions.filter(s => s.endTime != null);
    if (completedSessions.length === 0) return;

    let totalDuration = 0;
    const projectSummaries: Record<string, { duration: number, tasks: string[] }> = {};

    completedSessions.forEach(session => {
      totalDuration += session.duration;
      const pid = session.projectId || 'unassigned';
      if (!projectSummaries[pid]) {
        projectSummaries[pid] = { duration: 0, tasks: [] };
      }
      projectSummaries[pid].duration += session.duration;
      projectSummaries[pid].tasks.push(session.description);
    });

    const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    
    let text = `📅 Daily Summary (${dateStr})\n`;
    text += `Total Time: ${formatDurationHuman(totalDuration)}\n\n`;

    Object.entries(projectSummaries).forEach(([pid, data]) => {
      const projName = pid === 'unassigned' ? 'Uncategorized' : projects.find(p => p.id === pid)?.name || 'Unknown Project';
      text += `## ${projName} - ${formatDurationHuman(data.duration)}\n`;
      data.tasks.forEach(task => {
        text += `- ${task}\n`;
      });
      text += '\n';
    });

    try {
      await navigator.clipboard.writeText(text.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Failed to copy', e);
    }
  };

  const hasSessions = sessions.filter(s => s.endTime != null).length > 0;

  if (!hasSessions) return null;

  return (
    <button 
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-400 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-md transition-colors border border-slate-200 dark:border-slate-700"
      title="Copy markdown summary of today's work"
    >
      {copied ? <Check size={14} className="text-emerald-500" /> : <ClipboardCopy size={14} />}
      {copied ? 'Copied!' : 'Copy Summary'}
    </button>
  );
}
