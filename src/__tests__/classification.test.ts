import { describe, it, expect } from 'vitest';
import { classifySession } from '../ml/clustering';
import { Project, WorkSession } from '../data/types';

function getMockEmb(seed: number): number[] {
  const arr = new Array(384).fill(0);
  arr[seed % 384] = 1.0;
  return arr;
}

describe('Phase 2 Hierarchical Classification (KNN)', () => {
  it('Should strongly prefer explicit project name over generic semantic match', async () => {
    const kaggricultureEmb = getMockEmb(1);
    const playgroundEmb = getMockEmb(2);
    
    const projects: Project[] = [
      { id: 'p1', name: 'Kaggriculture', createdAt: 0, updatedAt: 0, isUserNamed: true },
      { id: 'p2', name: 'Playground Series', createdAt: 0, updatedAt: 0, isUserNamed: true }
    ];

    const historicalSessions: WorkSession[] = [
      { id: 's1', description: 'Kaggle cross validation', embedding: kaggricultureEmb, projectId: 'p1', classificationStatus: 'assigned', classificationConfidence: 1.0, duration: 100, startTime: 0, endTime: 100, createdAt: 0, updatedAt: 0 },
      { id: 's2', description: 'Playground EDA', embedding: playgroundEmb, projectId: 'p2', classificationStatus: 'assigned', classificationConfidence: 1.0, duration: 100, startTime: 0, endTime: 100, createdAt: 0, updatedAt: 0 }
    ];

    // Session: Explicitly mentions "Kaggriculture"
    const sessionDesc = "Improving Kaggriculture cross-validation score";
    // Give it embedding identical to playground to simulate false semantic merge threat
    const sessionEmb = getMockEmb(2);

    const result = classifySession(
      sessionEmb,
      sessionDesc,
      historicalSessions,
      projects,
      
      new Set()
    );

    // The explicit entity name match (weight 2.0) should override the semantic similarity (weight 1.0)
    expect(result.projectId).toBe('p1');
    expect(result.confidence).toBeGreaterThan(0.5);
  });

  it('Should flag generic sessions as needs_review if recent context is empty', async () => {
    const p1Emb = getMockEmb(3);
    const p2Emb = getMockEmb(4);

    const projects: Project[] = [
      { id: 'p1', name: 'FortyGuard', createdAt: 0, updatedAt: 0, isUserNamed: true },
      { id: 'p2', name: 'PhyCosmos', createdAt: 0, updatedAt: 0, isUserNamed: true }
    ];

    const historicalSessions: WorkSession[] = [
      { id: 's3', description: 'Fortyguard API', embedding: p1Emb, projectId: 'p1', classificationStatus: 'assigned', classificationConfidence: 1.0, duration: 100, startTime: 0, endTime: 100, createdAt: 0, updatedAt: 0 },
      { id: 's4', description: 'Phycosmos Sim', embedding: p2Emb, projectId: 'p2', classificationStatus: 'assigned', classificationConfidence: 1.0, duration: 100, startTime: 0, endTime: 100, createdAt: 0, updatedAt: 0 }
    ];

    const sessionDesc = "Doing some completely unrelated task";
    const sessionEmb = getMockEmb(5); // Unknown embedding

    const result = classifySession(
      sessionEmb,
      sessionDesc,
      historicalSessions,
      projects,
      
      new Set()
    );

    // Should not have enough confidence
    expect(['needs_review', 'unclassified']).toContain(
      result.projectId ? (result.confidence >= 0.5 ? 'assigned' : 'needs_review') : 'unclassified'
    );
  });
});

