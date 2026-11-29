import { describe, expect, it } from 'vitest';
import { PERMADEATH_POLICY } from '../systems/world/permadeath';
import { validateWorld, validateWorldSettings } from '../storage/worldStore';
import type { World } from '../types/world';

const validWorld: World = {
  id: 'world-1',
  currentTimeMinutes: 120,
  settings: {
    interruptionSensitivity: 'critical-and-important',
    difficultyPreset: 'normal',
  },
};

describe('global Permadeath policy', () => {
  it('is always enabled for the whole game and cannot be configured per world', () => {
    expect(PERMADEATH_POLICY).toEqual({
      enabled: true,
      scope: 'game',
      saveSlotsPerWorld: 1,
      allowRollback: false,
      allowRestore: false,
    });
    expect(Object.isFrozen(PERMADEATH_POLICY)).toBe(true);
    expect(() => validateWorldSettings({
      interruptionSensitivity: 'critical-only',
      difficultyPreset: 'normal',
      permadeath: false,
    })).toThrow(/global game rule/i);
  });
});

describe('world save validation', () => {
  it('accepts valid world data', () => {
    expect(() => validateWorld(validWorld)).not.toThrow();
  });

  it('rejects invalid identifiers, time, settings and duplicate continuation IDs', () => {
    expect(() => validateWorld({ ...validWorld, id: ' ' })).toThrow(/id/i);
    expect(() => validateWorld({ ...validWorld, currentTimeMinutes: -1 })).toThrow(/time/i);
    expect(() => validateWorld({ ...validWorld, settings: { ...validWorld.settings, difficultyPreset: 'impossible' } })).toThrow(/difficulty/i);
    expect(() => validateWorld({
      ...validWorld,
      consumedContinuationIds: ['same', 'same'],
    })).toThrow(/continuation/i);
  });

  it('rejects non-serializable data', () => {
    const invalid = { ...validWorld, extra: BigInt(1) };
    expect(() => validateWorld(invalid)).toThrow();
  });
});
