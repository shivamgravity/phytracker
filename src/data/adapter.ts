export interface IStorageAdapter {
  SessionRepo?: any;
  ProjectRepo?: any;
  FeedbackRepo?: any;
  ClusterRepo?: any;
}

let activeAdapter: IStorageAdapter | null = null;

export function setStorageAdapter(adapter: IStorageAdapter) {
  activeAdapter = adapter;
}

export function getStorageAdapter(): IStorageAdapter | null {
  return activeAdapter;
}
