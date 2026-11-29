// @vitest-environment node

import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createWorld, listWorlds, loadWorld, saveWorld } from '../storage/worldStore';
import type { World } from '../types/world';

const DATABASE_NAME = 'origins-worlds';

const world: World = {
  id: 'native-idb-world',
  currentTimeMinutes: 15,
  settings: {
    interruptionSensitivity: 'critical-and-important',
    difficultyPreset: 'normal',
  },
};

function deleteDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(DATABASE_NAME);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error ?? new Error('Could not delete native test database.'));
    request.onblocked = () => reject(new Error('Native test database deletion was blocked.'));
  });
}

describe('worldStore with the runtime IndexedDB implementation', () => {
  beforeEach(async () => {
    await deleteDatabase();
  });

  afterAll(async () => {
    await deleteDatabase();
  });

  it('creates, overwrites and reloads the one current world record', async () => {
    await expect(createWorld({
      id: world.id,
      settings: world.settings,
      initialTimeMinutes: world.currentTimeMinutes,
    })).resolves.toEqual(world);

    await saveWorld({ ...world, currentTimeMinutes: 45 });

    await expect(loadWorld(world.id)).resolves.toMatchObject({
      id: world.id,
      currentTimeMinutes: 45,
      settings: world.settings,
    });
    await expect(listWorlds()).resolves.toHaveLength(1);
  });

  it('keeps a missing world absent when a save is attempted', async () => {
    await expect(saveWorld(world)).rejects.toThrow(/does not exist/i);
    await expect(loadWorld(world.id)).resolves.toBeNull();
    await expect(listWorlds()).resolves.toHaveLength(0);
  });

  it('refuses duplicate world creation without replacing the current record', async () => {
    await createWorld({
      id: world.id,
      settings: world.settings,
      initialTimeMinutes: 15,
    });

    await expect(createWorld({
      id: world.id,
      settings: world.settings,
      initialTimeMinutes: 999,
    })).rejects.toBeTruthy();

    await expect(loadWorld(world.id)).resolves.toMatchObject({ currentTimeMinutes: 15 });
  });
});
