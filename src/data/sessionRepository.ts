import { getDB } from './database';
import { WorkSession } from './types';

export const LocalSessionRepo = {
  async create(session: WorkSession) {
    const db = await getDB();
    await db.put('sessions', session);
  },
  async get(id: string) {
    const db = await getDB();
    return db.get('sessions', id);
  },
  async update(session: WorkSession) {
    const db = await getDB();
    await db.put('sessions', session);
  },
  async getAll() {
    const db = await getDB();
    return db.getAll('sessions');
  },
  async getByDateRange(start: number, end: number) {
    const db = await getDB();
    return db.getAllFromIndex('sessions', 'startTime', IDBKeyRange.bound(start, end));
  },
  async getToday() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return LocalSessionRepo.getByDateRange(start.getTime(), end.getTime());
  },
  async delete(id: string) {
    const db = await getDB();
    await db.delete('sessions', id);
  },
  async deleteAll() {
    const db = await getDB();
    await db.clear('sessions');
  },
};

import { getStorageAdapter } from './adapter';
export const SessionRepo = new Proxy(LocalSessionRepo, {
  get(target, prop) {
    const adapter = getStorageAdapter();
    if (adapter && adapter.SessionRepo) {
      return (adapter.SessionRepo as any)[prop];
    }
    return (target as any)[prop];
  }
});
