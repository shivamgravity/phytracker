import { useState, useCallback, useEffect } from 'react';
import { Project, WorkSession } from '../data/types';
import { SessionRepo } from '../data/sessionRepository';
import { ProjectRepo } from '../data/projectRepository';

export function useDashboard(viewDate: Date | null = null) {
  const [sessions, setSessions] = useState<WorkSession[]>([]);
  const [allSessions, setAllSessions] = useState<WorkSession[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [activeProjects, setActiveProjects] = useState<Project[]>([]);

  const reload = useCallback(async () => {
    const [fetchedAllSessions, fetchedProjects] = await Promise.all([
      SessionRepo.getAll(),
      ProjectRepo.getAll()
    ]);
    
    setAllSessions(fetchedAllSessions);
    setAllProjects(fetchedProjects);
    setActiveProjects(fetchedProjects.filter(p => !p.isArchived));

    let startCutoff = 0;
    let endCutoff = Infinity;

    if (viewDate) {
      // Viewing a historical day
      const startOfDay = new Date(viewDate);
      startOfDay.setHours(4, 0, 0, 0);
      startCutoff = startOfDay.getTime();
      
      const endOfDay = new Date(startOfDay);
      endOfDay.setDate(endOfDay.getDate() + 1);
      endCutoff = endOfDay.getTime();
    } else {
      // Today mode
      const now = new Date();
      const startOfDay = new Date(now);
      if (now.getHours() < 4) {
        startOfDay.setDate(startOfDay.getDate() - 1);
      }
      startOfDay.setHours(4, 0, 0, 0);
      startCutoff = startOfDay.getTime();
    }

    const filteredSessions = fetchedAllSessions.filter((s) => {
      if (viewDate) {
        // Must fall within the 4AM-4AM window of that day
        return s.startTime >= startCutoff && s.startTime < endCutoff;
      } else {
        // For today, anything that started after cutoff or ended after cutoff
        return s.startTime >= startCutoff || (s.endTime && s.endTime >= startCutoff);
      }
    });
    setSessions(filteredSessions);

    const todayProjectIds = new Set(filteredSessions.map((s) => s.projectId).filter(Boolean));
    const todayProjects = fetchedProjects.filter((p) => todayProjectIds.has(p.id));
    setProjects(todayProjects);
  }, [viewDate]);

  useEffect(() => {
    reload();
    const interval = setInterval(reload, 60000);
    return () => clearInterval(interval);
  }, [reload]);

  return { projects, allProjects, activeProjects, sessions, allSessions, reload };
}
