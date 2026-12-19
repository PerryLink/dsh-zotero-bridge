import { describe, expect, it } from 'vitest';
import { getZoteroBridgeSafetyPolicy } from '../src/v2-sqlite-readonly.js';

describe('dsh-zotero-bridge v2 read-only SQLite snapshot policy', () => {
  it('enforces temp snapshot copy when Zotero desktop is running', () => {
    const res = getZoteroBridgeSafetyPolicy(true);
    expect(res.policy.allowDirectWriteWhileZoteroOpen).toBe(false);
    expect(res.useTempSnapshotCopy).toBe(true);
  });
});
