import { getDB } from './database';
import { ClassificationFeedback } from './types';

export const LocalFeedbackRepo = {
  async create(feedback: ClassificationFeedback) {
    const db = await getDB();
    await db.put('feedback', feedback);
  },
  async get(id: string) {
    const db = await getDB();
    return db.get('feedback', id);
  },
  async getAll() {
    const db = await getDB();
    return db.getAll('feedback');
  },
  async delete(id: string) {
    const db = await getDB();
    await db.delete('feedback', id);
  },
  async deleteAll() {
    const db = await getDB();
    await db.clear('feedback');
  },
};

import { getStorageAdapter } from './adapter';
export const FeedbackRepo = new Proxy(LocalFeedbackRepo, {
  get(target, prop) {
    const adapter = getStorageAdapter();
    if (adapter && adapter.FeedbackRepo) {
      return (adapter.FeedbackRepo as any)[prop];
    }
    return (target as any)[prop];
  }
});
