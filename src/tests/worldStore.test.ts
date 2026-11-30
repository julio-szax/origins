import { describe, expect, it } from 'vitest';
import {
  CorruptWorldSaveError,
  createWorld,
  listWorlds,
  loadWorld,
  saveWorld,
  validateWorld,
  validateWorldSettings,
} from '../storage/worldStore';
import { PERMADEATH_POLICY } from '../systems/world/permadeath';
import type { World } from '../types/world';
import { createCharacter } from '../systems/character/character';
import { createMemoryIndexedDb } from './helpers/memoryIndexedDb';

const validWorld: World = {
  id: 'world-1',
  currentTimeMinutes: 120,
  calendarOriginIso: '2026-01-01T00:00:00.000Z',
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

  it('rejects an invalid calendar origin', () => {
    expect(() => validateWorld({ ...validWorld, calendarOriginIso: 'not-a-date' })).toThrow(/calendar origin/i);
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

describe('IndexedDB world persistence', () => {
  it('creates a world once and refuses to create a second save with the same id', async () => {
    const database = createMemoryIndexedDb();
    const created = await createWorld({
      id: validWorld.id,
      settings: validWorld.settings,
      initialTimeMinutes: 120,
      calendarOriginIso: validWorld.calendarOriginIso,
    }, database);
    expect(created).toEqual(validWorld);
    await expect(createWorld({
      id: validWorld.id,
      settings: validWorld.settings,
    }, database)).rejects.toBeTruthy();
  });

  it('persists the player character with the world and exposes its name in the world list', async () => {
    const database = createMemoryIndexedDb();
    const playerCharacter = {
      id: 'character-1',
      name: 'Alex',
      birthTimeMinutes: -525600,
      creationMode: 'random' as const,
      personality: {
        openness: 50,
        conscientiousness: 50,
        extraversion: 50,
        agreeableness: 50,
        emotionalStability: 50,
      },
    };
    await createWorld({
      id: validWorld.id,
      settings: validWorld.settings,
      calendarOriginIso: validWorld.calendarOriginIso,
      playerCharacter,
    }, database);

    await expect(loadWorld(validWorld.id, database)).resolves.toMatchObject({ playerCharacter });
    await expect(listWorlds(database)).resolves.toMatchObject([
      { id: validWorld.id, readable: true, characterName: 'Alex' },
    ]);
  });

  it('persists generated character attributes, potential, interests, modifiers and genetics in the single world save', async () => {
    const database = createMemoryIndexedDb();
    const playerCharacter = createCharacter({
      id: 'character-with-development',
      name: 'Alex',
      birthTimeMinutes: -525600,
      mode: 'random',
      seed: 'development-save-test',
    });
    await createWorld({
      id: validWorld.id,
      settings: validWorld.settings,
      calendarOriginIso: validWorld.calendarOriginIso,
      playerCharacter,
    }, database);

    const loaded = await loadWorld(validWorld.id, database);
    expect(loaded?.playerCharacter?.development).toEqual(playerCharacter.development);
    expect(loaded?.playerCharacter?.development?.attributes).toHaveProperty('intelligence');
    expect(loaded?.playerCharacter?.development?.potential).toHaveProperty('perception');
    expect(loaded?.playerCharacter?.genetics).toEqual(playerCharacter.genetics);
    expect(loaded?.playerCharacter?.genetics?.inheritedFrom).toHaveProperty('memory');
    expect(loaded?.playerCharacter?.genetics?.parentSources).toEqual({ mother: 'generated', father: 'generated' });
  });

  it('overwrites the current save and loads only its latest state', async () => {
    const database = createMemoryIndexedDb();
    await createWorld({ id: validWorld.id, settings: validWorld.settings }, database);
    await saveWorld({ ...validWorld, currentTimeMinutes: 180 }, database);
    await saveWorld({ ...validWorld, currentTimeMinutes: 240 }, database);

    await expect(loadWorld(validWorld.id, database)).resolves.toMatchObject({
      id: validWorld.id,
      currentTimeMinutes: 240,
    });
    await expect(listWorlds(database)).resolves.toHaveLength(1);
  });

  it('returns null for a world that does not exist', async () => {
    await expect(loadWorld('missing', createMemoryIndexedDb())).resolves.toBeNull();
  });

  it('closes a database connection if an open request succeeds after being blocked', async () => {
    const database = createMemoryIndexedDb();
    database.blockNextOpen();

    await expect(createWorld({
      id: validWorld.id,
      settings: validWorld.settings,
    }, database)).rejects.toThrow(/blocked/i);

    expect(database.closedConnections).toBe(1);
  });

  it('does not create a world as a side effect of saving', async () => {
    await expect(saveWorld(validWorld, createMemoryIndexedDb())).rejects.toThrow(/does not exist/i);
  });

  it('keeps worlds isolated when one world is saved', async () => {
    const database = createMemoryIndexedDb();
    await createWorld({ id: 'world-a', settings: validWorld.settings, initialTimeMinutes: 10 }, database);
    await createWorld({ id: 'world-b', settings: validWorld.settings, initialTimeMinutes: 20 }, database);

    await saveWorld({ ...validWorld, id: 'world-a', currentTimeMinutes: 99 }, database);

    await expect(loadWorld('world-a', database)).resolves.toMatchObject({ currentTimeMinutes: 99 });
    await expect(loadWorld('world-b', database)).resolves.toMatchObject({ currentTimeMinutes: 20 });
    await expect(listWorlds(database)).resolves.toHaveLength(2);
  });

  it('does not overwrite a corrupted current save', async () => {
    const database = createMemoryIndexedDb();
    database.corruptRecord(validWorld.id, {
      id: validWorld.id,
      schemaVersion: 999,
      savedAt: new Date().toISOString(),
      world: validWorld,
    });

    await expect(saveWorld({ ...validWorld, currentTimeMinutes: 500 }, database))
      .rejects.toThrow(/unreadable world save/i);
    await expect(listWorlds(database)).resolves.toMatchObject([
      { id: validWorld.id, readable: false },
    ]);
  });

  it('preserves the original world when duplicate creation aborts', async () => {
    const database = createMemoryIndexedDb();
    await createWorld({ id: validWorld.id, settings: validWorld.settings, initialTimeMinutes: 40 }, database);

    await expect(createWorld({
      id: validWorld.id,
      settings: validWorld.settings,
      initialTimeMinutes: 900,
    }, database)).rejects.toBeTruthy();

    await expect(loadWorld(validWorld.id, database))
      .resolves.toMatchObject({ currentTimeMinutes: 40 });
  });

  it('marks an unreadable save without restoring an earlier state', async () => {
    const database = createMemoryIndexedDb();
    await createWorld({ id: validWorld.id, settings: validWorld.settings }, database);
    const summary = await listWorlds(database);
    expect(summary[0]?.readable).toBe(true);

    const corruptDatabase = createMemoryIndexedDb();
    corruptDatabase.corruptRecord('corrupt-world', {
      id: 'corrupt-world',
      schemaVersion: 999,
      savedAt: new Date().toISOString(),
      world: { ...validWorld, id: 'corrupt-world' },
    });
    await expect(listWorlds(corruptDatabase)).resolves.toEqual([{
      id: 'corrupt-world', currentTimeMinutes: 0, savedAt: '', readable: false,
    }]);
    await expect(loadWorld('corrupt-world', corruptDatabase)).rejects.toBeInstanceOf(CorruptWorldSaveError);
  });
});
