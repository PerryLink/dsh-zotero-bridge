export interface ZoteroSyncPolicy {
  mode: 'read-only-sqlite-snapshot';
  allowDirectWriteWhileZoteroOpen: false;
  oneWayImportToRep: true;
}

/**
 * Enforces safe read-only SQLite snapshot access for local Zotero libraries
 * so concurrent Zotero desktop sessions never hit SQLite lock corruption.
 */
export function getZoteroBridgeSafetyPolicy(zoteroRunning: boolean): {
  policy: ZoteroSyncPolicy;
  useTempSnapshotCopy: boolean;
} {
  return {
    policy: {
      mode: 'read-only-sqlite-snapshot',
      allowDirectWriteWhileZoteroOpen: false,
      oneWayImportToRep: true,
    },
    useTempSnapshotCopy: zoteroRunning,
  };
}
