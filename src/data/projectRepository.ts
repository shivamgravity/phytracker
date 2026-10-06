import { getDB } from './database';
import { Project } from './types';

export const LocalProjectRepo = {
  async create(project: Project) {
    const db = await getDB();
    await db.put('projects', project);
  },
  async get(id: string) {
    const db = await getDB();
    return db.get('projects', id);
  },
  async update(project: Project) {
    const db = await getDB();
    await db.put('projects', project);
  },
  async getAll() {
    const db = await getDB();
    return db.getAll('projects');
  },
  async delete(id: string) {
    const db = await getDB();
    await db.delete('projects', id);
  },
  async deleteAll() {
    const db = await getDB();
    await db.clear('projects');
  },
};

import { getStorageAdapter } from './adapter';
export const ProjectRepo = new Proxy(LocalProjectRepo, {
  get(target, prop) {
    const adapter = getStorageAdapter();
    if (adapter && adapter.ProjectRepo) {
      return (adapter.ProjectRepo as any)[prop];
    }
    return (target as any)[prop];
  }
});
