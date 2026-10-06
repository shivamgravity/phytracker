import { useState, useEffect, useCallback } from 'react';
import { WorkCluster } from '../data/types';
import { ClusterRepo } from '../data/clusterRepository';

export function useClusters() {
  const [clusters, setClusters] = useState<WorkCluster[]>([]);

  const loadClusters = useCallback(async () => {
    const all = await ClusterRepo.getAll();
    setClusters(all);
  }, []);

  useEffect(() => {
    loadClusters();
  }, [loadClusters]);

  return { clusters, loadClusters };
}
