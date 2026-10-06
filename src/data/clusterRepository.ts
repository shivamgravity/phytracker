import { getDB } from './database';
import { WorkCluster } from './types';

export const LocalClusterRepo = {
  async create(cluster: WorkCluster) {
    const db = await getDB();
    await db.put('clusters', cluster);
  },
  async get(id: string) {
    const db = await getDB();
    return db.get('clusters', id);
  },
  async update(cluster: WorkCluster) {
    const db = await getDB();
    await db.put('clusters', cluster);
  },
  async getAll() {
    const db = await getDB();
    return db.getAll('clusters');
  },
  async delete(id: string) {
    const db = await getDB();
    await db.delete('clusters', id);
  },
  async deleteAll() {
    const db = await getDB();
    await db.clear('clusters');
  },
};

import { getStorageAdapter } from './adapter';
export const ClusterRepo = new Proxy(LocalClusterRepo, {
  get(target, prop) {
    const adapter = getStorageAdapter();
    if (adapter && adapter.ClusterRepo) {
      return (adapter.ClusterRepo as any)[prop];
    }
    return (target as any)[prop];
  }
});
