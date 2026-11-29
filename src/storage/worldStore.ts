import type { World, WorldSettings } from '../types/world';
import { validateCharacter } from '../systems/character/character';
import type { Character } from '../types/character';
import { getDeviceLocalCalendarOriginIso } from '../systems/time/calendar';

const DATABASE_NAME = 'origins-worlds';
const DATABASE_VERSION = 1;
const WORLD_STORE = 'worlds';
const SAVE_SCHEMA_VERSION = 1;

export interface WorldSaveRecord {
  id: string;
  schemaVersion: number;
  savedAt: string;
  world: World;
}

export interface WorldSummary {
  id: string;
  currentTimeMinutes: number;
  savedAt: string;
  readable: boolean;
  characterName?: string;
}

export class CorruptWorldSaveError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CorruptWorldSaveError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateWorldSettings(value: unknown): asserts value is WorldSettings {
  if (!isRecord(value)) throw new Error('World settings must be an object.');
  if (value.interruptionSensitivity !== 'critical-only' &&
      value.interruptionSensitivity !== 'critical-and-important') {
    throw new Error('Invalid interruption sensitivity.');
  }
  if (!['casual', 'normal', 'realistic', 'extreme'].includes(String(value.difficultyPreset))) {
    throw new Error('Invalid difficulty preset.');
  }
  if ('permadeath' in value) {
    throw new Error('Permadeath is a global game rule, not a world setting.');
  }
}

export function validateWorld(value: unknown): asserts value is World {
  if (!isRecord(value)) throw new Error('World data must be an object.');
  if (typeof value.id !== 'string' || !value.id.trim()) throw new Error('World id is required.');
  if (!Number.isSafeInteger(value.currentTimeMinutes) || Number(value.currentTimeMinutes) < 0) {
    throw new Error('World time must be a non-negative safe integer.');
  }
  if (value.calendarOriginIso !== undefined &&
      (typeof value.calendarOriginIso !== 'string' || !Number.isFinite(Date.parse(value.calendarOriginIso)))) {
    throw new Error('World calendar origin is invalid.');
  }
  validateWorldSettings(value.settings);
  if (value.playerCharacter !== undefined) {
    try {
      validateCharacter(value.playerCharacter as Character);
    } catch {
      throw new Error('World player character is invalid.');
    }
  }
  if (value.consumedContinuationIds !== undefined) {
    if (!Array.isArray(value.consumedContinuationIds) ||
        value.consumedContinuationIds.some((id) => typeof id !== 'string' || !id.trim()) ||
        new Set(value.consumedContinuationIds).size !== value.consumedContinuationIds.length) {
      throw new Error('World consumed continuation IDs are invalid.');
    }
  }
  const serialized = JSON.stringify(value);
  if (serialized === undefined) throw new Error('World data is not serializable.');
  try {
    JSON.parse(serialized);
  } catch {
    throw new Error('World data is not valid JSON.');
  }
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed.'));
  });
}

function transactionResult(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('IndexedDB transaction aborted.'));
    transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB transaction failed.'));
  });
}

function openDatabase(factory: IDBFactory = indexedDB): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(DATABASE_NAME, DATABASE_VERSION);
    let settled = false;

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(WORLD_STORE)) {
        database.createObjectStore(WORLD_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => {
      const database = request.result;
      // An open request may succeed after its blocked event was already reported.
      // Close that late connection instead of leaking it after the caller has failed.
      if (settled) {
        database.close();
        return;
      }
      database.onversionchange = () => database.close();
      settled = true;
      resolve(database);
    };
    request.onerror = () => {
      if (settled) return;
      settled = true;
      reject(request.error ?? new Error('Could not open world storage.'));
    };
    request.onblocked = () => {
      if (settled) return;
      settled = true;
      reject(new Error('World storage upgrade is blocked by another open session.'));
    };
  });
}

function toSaveRecord(world: World): WorldSaveRecord {
  validateWorld(world);
  return {
    id: world.id,
    schemaVersion: SAVE_SCHEMA_VERSION,
    savedAt: new Date().toISOString(),
    world: JSON.parse(JSON.stringify(world)) as World,
  };
}

function validateSaveRecord(value: unknown, expectedId?: string): WorldSaveRecord {
  if (!isRecord(value) || value.schemaVersion !== SAVE_SCHEMA_VERSION ||
      typeof value.id !== 'string' || typeof value.savedAt !== 'string') {
    throw new CorruptWorldSaveError('This world save is unreadable or uses an unsupported version.');
  }
  try {
    validateWorld(value.world);
  } catch {
    throw new CorruptWorldSaveError('This world save is corrupted. It will not be restored from an older state.');
  }
  if (value.id !== value.world.id || (expectedId !== undefined && value.id !== expectedId)) {
    throw new CorruptWorldSaveError('World save identity does not match its contents.');
  }
  if (!Number.isFinite(Date.parse(value.savedAt))) {
    throw new CorruptWorldSaveError('World save timestamp is invalid.');
  }
  return value as unknown as WorldSaveRecord;
}

/** Creates a world once. Its ID cannot be used to create another save slot. */
export async function createWorld(
  input: { id: string; settings: WorldSettings; initialTimeMinutes?: number; calendarOriginIso?: string; playerCharacter?: Character },
  factory: IDBFactory = indexedDB,
): Promise<World> {
  const world: World = {
    id: input.id,
    currentTimeMinutes: input.initialTimeMinutes ?? 0,
    calendarOriginIso: input.calendarOriginIso ?? getDeviceLocalCalendarOriginIso(),
    settings: { ...input.settings },
    ...(input.playerCharacter ? { playerCharacter: JSON.parse(JSON.stringify(input.playerCharacter)) as Character } : {}),
  };
  const record = toSaveRecord(world);
  const database = await openDatabase(factory);
  try {
    const transaction = database.transaction(WORLD_STORE, 'readwrite');
    const completed = transactionResult(transaction);
    transaction.objectStore(WORLD_STORE).add(record);
    await completed;
    return world;
  } finally {
    database.close();
  }
}

/**
 * The only write operation. Autosave and manual save both call this function,
 * replacing the one current record for the world in a single IDB transaction.
 */
export async function saveWorld(world: World, factory: IDBFactory = indexedDB): Promise<void> {
  const record = toSaveRecord(world);
  const database = await openDatabase(factory);
  try {
    const transaction = database.transaction(WORLD_STORE, 'readwrite');
    const completed = transactionResult(transaction);
    const store = transaction.objectStore(WORLD_STORE);
    const existing = store.get(record.id);
    let saveFailure: Error | null = null;
    existing.onsuccess = () => {
      if (existing.result === undefined) {
        saveFailure = new Error('Cannot save a world that does not exist.');
        transaction.abort();
        return;
      }
      try {
        validateSaveRecord(existing.result, record.id);
      } catch (error) {
        saveFailure = new Error('Cannot overwrite an unreadable world save.', { cause: error });
        transaction.abort();
        return;
      }
      store.put(record);
    };
    try {
      await completed;
    } catch (error) {
      if (saveFailure) throw saveFailure;
      throw error;
    }
  } finally {
    database.close();
  }
}

export const autosaveWorld = saveWorld;
export const saveWorldManually = saveWorld;

/** Loads only the current save. No historical state or rollback path exists. */
export async function loadWorld(id: string, factory: IDBFactory = indexedDB): Promise<World | null> {
  const database = await openDatabase(factory);
  try {
    const transaction = database.transaction(WORLD_STORE, 'readonly');
    const completed = transactionResult(transaction);
    const raw = await requestResult(transaction.objectStore(WORLD_STORE).get(id));
    await completed;
    if (raw === undefined) return null;
    return JSON.parse(JSON.stringify(validateSaveRecord(raw, id).world)) as World;
  } finally {
    database.close();
  }
}

/** Lists current world records; unreadable records remain visible and are never silently replaced. */
export async function listWorlds(factory: IDBFactory = indexedDB): Promise<WorldSummary[]> {
  const database = await openDatabase(factory);
  try {
    const transaction = database.transaction(WORLD_STORE, 'readonly');
    const completed = transactionResult(transaction);
    const records = await requestResult(transaction.objectStore(WORLD_STORE).getAll());
    await completed;
    return records.map((record: unknown) => {
      try {
        const valid = validateSaveRecord(record);
        return {
          id: valid.id,
          currentTimeMinutes: valid.world.currentTimeMinutes,
          savedAt: valid.savedAt,
          readable: true,
          ...(valid.world.playerCharacter ? { characterName: valid.world.playerCharacter.name } : {}),
        };
      } catch {
        const id = isRecord(record) && typeof record.id === 'string' ? record.id : 'unknown';
        return { id, currentTimeMinutes: 0, savedAt: '', readable: false };
      }
    });
  } finally {
    database.close();
  }
}
