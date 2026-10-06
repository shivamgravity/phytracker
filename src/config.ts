/** Cosine similarity threshold for matching sessions to existing clusters.
 *  Values range from -1 (opposite) to 1 (identical).
 *
 *  Calibrated empirically with Xenova/all-MiniLM-L6-v2:
 *  - Same-topic sessions (e.g. API work) score ~0.09–0.47 pairwise similarity
 *  - Cross-topic sessions score ~0.00–0.13
 *  - 0.45 correctly groups related work while keeping unrelated sessions separate.
 *
 *  ⚠️  This model produces lower absolute similarity scores than larger models.
 *  Do NOT use thresholds like 0.75+ — they will create a new cluster for every session. */
export const CLUSTER_SIMILARITY_THRESHOLD = 0.45;

/** Sessions shorter than this will still be saved, but flagged as very short. */
export const MIN_SESSION_DURATION_MS = 5000; // 5 seconds

/** Maximum characters for a session description. */
export const MAX_DESCRIPTION_LENGTH = 500;

/** Hugging Face model identifier for Transformers.js.
 *  Xenova/all-MiniLM-L6-v2: ~23MB download, 384-dim embeddings, excellent semantic quality. */
export const EMBEDDING_MODEL = 'Xenova/all-MiniLM-L6-v2';

/** Show ML debug panel and seed data controls. Enabled in dev mode automatically. */
export const DEBUG_MODE = import.meta.env.DEV;
