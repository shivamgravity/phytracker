import { describe, it, expect } from 'vitest';
import { deriveClusterName } from '../utils/nameDeriver';

describe('deriveClusterName', () => {
  it('removes stop words and capitalizes', () => {
    expect(deriveClusterName('debugging the temperature API')).toBe('Temperature api');
  });
  it('returns New Work for empty', () => {
    expect(deriveClusterName('')).toBe('New Work');
  });
});
