export type ClassificationStatus = 'pending' | 'assigned' | 'needs_review' | 'unclassified' | 'matches_archived';

// Legacy Phase 1 type (kept for migration only)
export interface WorkCluster {
  id: string;
  name: string;
  centroid: number[];
  sessionIds: string[];
  totalDuration: number;
  createdAt: number;
  updatedAt: number;
  isUserNamed: boolean;
}

export interface WorkSession {
  id: string;
  description: string;
  startTime: number;
  endTime: number | null;
  duration: number;
  
  // Phase 1 legacy
  clusterId?: string | null;
  
  // Phase 2
  projectId: string | null;
  
  classificationStatus: ClassificationStatus;
  classificationConfidence: number | null;
  
  embedding: number[] | null;
  createdAt: number;
  updatedAt: number;
}

export interface Project {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  isUserNamed: boolean;
  isArchived?: boolean;
}

export interface ClassificationFeedback {
  id: string;
  sessionId: string;
  
  previousProjectId: string | null;
  correctedProjectId: string;
  
  createdAt: number;
}
