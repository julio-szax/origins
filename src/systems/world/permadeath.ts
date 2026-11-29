/**
 * Permadeath is a permanent rule of ORIGINS as a whole.
 * It is deliberately not part of WorldSettings and cannot be changed by players.
 */
export const PERMADEATH_POLICY = Object.freeze({
  enabled: true,
  scope: 'game',
  saveSlotsPerWorld: 1,
  allowRollback: false,
  allowRestore: false,
} as const);
