import { useState, useEffect } from 'react';
import { embeddingService, ModelStatus } from '../ml/embeddings';

export function useModelStatus() {
  const [status, setStatus] = useState<ModelStatus>('idle');

  useEffect(() => {
    embeddingService.onStatusChange(setStatus);
    embeddingService.initializeModel();
  }, []);

  return status;
}
