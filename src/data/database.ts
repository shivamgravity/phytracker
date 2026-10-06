import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { WorkSession, WorkCluster, Project, ClassificationFeedback } from './types';

interface PhyTrackerDB extends DBSchema {
  sessions: {
    key: string;
    value: WorkSession;
    indexes: { 'startTime': number, 'clusterId': string, 'projectId': string };
  };
  clusters: {
    key: string;
    value: WorkCluster; // Legacy for migration only
  };
  projects: {
    key: string;
    value: Project;
  };
  feedback: {
    key: string;
    value: ClassificationFeedback;
    indexes: { 'sessionId': string };
  };
  settings: {
    key: string;
    value: any;
  };
}

let dbPromise: Promise<IDBPDatabase<PhyTrackerDB>>;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<PhyTrackerDB>('phytracker', 2, {
      async upgrade(db, oldVersion, _newVersion, transaction) {
        if (oldVersion < 1) {
          const sessionStore = db.createObjectStore('sessions', { keyPath: 'id' });
          sessionStore.createIndex('startTime', 'startTime');
          sessionStore.createIndex('clusterId', 'clusterId');
          db.createObjectStore('clusters', { keyPath: 'id' });
          db.createObjectStore('settings', { keyPath: 'key' });
        }
        
        if (oldVersion < 2) {
          if (!db.objectStoreNames.contains('projects')) {
            db.createObjectStore('projects', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('feedback')) {
            const feedbackStore = db.createObjectStore('feedback', { keyPath: 'id' });
            feedbackStore.createIndex('sessionId', 'sessionId');
          }
          
          const sessionStore = transaction.objectStore('sessions');
          if (!sessionStore.indexNames.contains('projectId')) {
            sessionStore.createIndex('projectId', 'projectId');
          }

          const clustersStore = transaction.objectStore('clusters');
          const projectsStore = transaction.objectStore('projects');
          
          let cursor = await clustersStore.openCursor();
          while (cursor) {
            const cluster = cursor.value;
            const project: Project = {
              id: cluster.id,
              name: cluster.name,
              createdAt: cluster.createdAt,
              updatedAt: cluster.updatedAt,
              isUserNamed: cluster.isUserNamed
            };
            await projectsStore.put(project);
            cursor = await cursor.continue();
          }
          
          let sessionCursor = await sessionStore.openCursor();
          while (sessionCursor) {
            const session = sessionCursor.value;
            if (!session.projectId && session.clusterId) {
              session.projectId = session.clusterId;
              session.classificationStatus = 'assigned';
              session.classificationConfidence = 1.0;
              await sessionCursor.update(session);
            } else if (!session.classificationStatus) {
              session.classificationStatus = 'unclassified';
              session.projectId = null;
              await sessionCursor.update(session);
            }
            sessionCursor = await sessionCursor.continue();
          }
        }
      }
    });
  }
  return dbPromise;
}
