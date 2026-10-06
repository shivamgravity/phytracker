import { WorkSession } from '../data/types';

const STOP_WORDS = new Set([
  'working', 'on', 'fixing', 'debugging', 'implementing', 'the', 'a', 'my', 'for', 'to', 'and', 'in', 'of', 'with', 'is', 'it', 'this', 'that', 'some', 'task', 'project', 'work'
]);

function getTokens(text: string): string[] {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 2 && !STOP_WORDS.has(w));
}

// Fallback for single description
export function deriveClusterName(description: string): string {
  const tokens = getTokens(description);
  if (tokens.length === 0) return 'New Work';
  const selected = tokens.slice(0, 3).join(' ');
  return selected.charAt(0).toUpperCase() + selected.slice(1);
}

// Advanced TF-IDF based naming for a project
export function deriveProjectName(projectSessions: WorkSession[], allSessions: WorkSession[]): string {
  if (projectSessions.length === 0) return 'New Project';
  if (projectSessions.length === 1) return deriveClusterName(projectSessions[0].description);

  // 1. Calculate Document Frequency (DF) across all sessions
  const df = new Map<string, number>();
  for (const session of allSessions) {
    const uniqueTokens = new Set(getTokens(session.description));
    for (const token of uniqueTokens) {
      df.set(token, (df.get(token) || 0) + 1);
    }
  }

  const N = allSessions.length;

  // 2. Calculate Term Frequency (TF) within this project
  const tf = new Map<string, number>();
  let totalProjectTokens = 0;
  for (const session of projectSessions) {
    const tokens = getTokens(session.description);
    for (const token of tokens) {
      tf.set(token, (tf.get(token) || 0) + 1);
      totalProjectTokens++;
    }
  }

  // 3. Compute TF-IDF
  const tfidf = new Map<string, number>();
  for (const [token, count] of tf.entries()) {
    const termFreq = count / totalProjectTokens;
    const docFreq = df.get(token) || 1;
    // inverse document frequency: log(total docs / docs with term)
    const idf = Math.log(N / docFreq);
    tfidf.set(token, termFreq * idf);
  }

  // 4. Get top 2-3 tokens
  const sortedTokens = Array.from(tfidf.entries())
    .sort((a, b) => b[1] - a[1])
    .map(entry => entry[0]);

  if (sortedTokens.length === 0) return 'New Project';
  
  const selected = sortedTokens.slice(0, Math.min(3, sortedTokens.length)).join(' ');
  return selected.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
