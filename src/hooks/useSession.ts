import { useState, useEffect } from 'react';
import { WorkSession } from '../data/types';
import { SessionRepo } from '../data/sessionRepository';
import { ProjectRepo } from '../data/projectRepository';
import { embeddingService } from '../ml/embeddings';
import { classifySession } from '../ml/clustering';

export function useSession(onSessionUpdate: () => void) {
  const [activeSession, setActiveSession] = useState<WorkSession | null>(null);

  // On mount: recover any session that was active when the page was closed/refreshed
  useEffect(() => {
    const checkActiveSession = async () => {
      const activeId = localStorage.getItem('activeSessionId');
      if (!activeId) return;

      const session = await SessionRepo.get(activeId);
      if (session && !session.endTime) {
        // Session was running — resume timer
        setActiveSession(session);
      } else if (session && session.endTime && session.embedding === null) {
        // Session ended but embedding was never generated (e.g. browser was closed mid-categorization)
        // Retry categorization now
        localStorage.removeItem('activeSessionId');
        processEmbedding(session);
      } else {
        localStorage.removeItem('activeSessionId');
      }
    };
    checkActiveSession();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startSession = async (description: string) => {
    const newSession: WorkSession = {
      id: crypto.randomUUID(),
      description,
      startTime: Date.now(),
      endTime: null,
      duration: 0,
      
      projectId: null,
      
      classificationStatus: 'pending',
      classificationConfidence: null,
      
      embedding: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await SessionRepo.create(newSession);
    localStorage.setItem('activeSessionId', newSession.id);
    setActiveSession(newSession);
    onSessionUpdate();
  };

  const processEmbedding = async (session: WorkSession) => {
    try {
      console.info('[useSession] Generating embedding for:', session.description);
      const embedding = await embeddingService.generate(session.description);
      
      const projects = await ProjectRepo.getAll();
      
      // Calculate recent projects context (last 5 sessions)
      const allSessions = await SessionRepo.getAll();
      allSessions.sort((a, b) => b.endTime! - a.endTime!);
      const recentSessions = allSessions.filter(s => s.endTime !== null && s.projectId).slice(0, 5);
      const recentProjects = new Set(recentSessions.map(s => s.projectId!));

      const classification = classifySession(
        embedding,
        session.description,
        allSessions,
        projects,
        recentProjects
      );

      console.info('[useSession] Classification result:', classification);
      
      let finalProjectId = classification.projectId;
      
      
      if (!finalProjectId) {
        finalProjectId = null;
      }

      let status: 'assigned' | 'needs_review' | 'unclassified' | 'matches_archived' = 'assigned';
      if (!finalProjectId) status = 'unclassified';
      else if (classification.reason === 'Matched archived project') status = 'matches_archived';
      else if (classification.reason.includes('Ambiguous')) status = 'needs_review';

      await SessionRepo.update({ 
        ...session, 
        embedding, 
        projectId: finalProjectId,
        classificationStatus: status,
        classificationConfidence: classification.confidence,
        updatedAt: Date.now() 
      });
      onSessionUpdate();
      
    } catch (err) {
      console.error('[useSession] Embedding/clustering failed:', err);
      await SessionRepo.update({
        ...session,
        embedding: [], // Empty array as sentinel for failure
        classificationStatus: 'unclassified',
        updatedAt: Date.now(),
      });
      onSessionUpdate();
    }
  };

  const stopSession = async () => {
    if (!activeSession) return;

    const endTime = Date.now();
    const stoppedSession: WorkSession = {
      ...activeSession,
      endTime,
      duration: endTime - activeSession.startTime,
      updatedAt: Date.now(),
    };

    // 1. Persist the stopped session immediately (timer stops, session is safe)
    await SessionRepo.update(stoppedSession);
    setActiveSession(null);
    localStorage.removeItem('activeSessionId');
    onSessionUpdate();

    // 2. Kick off embedding + clustering asynchronously (non-blocking)
    processEmbedding(stoppedSession);
  };

  const createManualSession = async (description: string, startTime: number, durationMs: number) => {
    const endTime = startTime + durationMs;
    const newSession: WorkSession = {
      id: crypto.randomUUID(),
      description,
      startTime,
      endTime,
      duration: durationMs,
      projectId: null,
      classificationStatus: 'pending',
      classificationConfidence: null,
      embedding: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await SessionRepo.create(newSession);
    onSessionUpdate();
    // Non-blocking background categorization
    processEmbedding(newSession);
  };

  return { activeSession, startSession, stopSession, createManualSession };
}
