import type { World } from '../types/world';
import { autosaveWorld } from './worldStore';

export const AUTOSAVE_INTERVAL_MS = 5 * 60 * 1000;

export interface AutosaveControllerOptions {
  getWorld: () => World | null;
  save?: (world: World) => Promise<void>;
  onError?: (error: unknown) => void;
  intervalMs?: number;
  setIntervalFn?: (callback: () => void, delay: number) => ReturnType<typeof setInterval>;
  clearIntervalFn?: (handle: ReturnType<typeof setInterval>) => void;
}

/**
 * Coordinates periodic and event-triggered saves.
 * Both paths use the same single-record save operation; there are no snapshots.
 */
export function createAutosaveController(options: AutosaveControllerOptions) {
  const save = options.save ?? ((world: World) => autosaveWorld(world));
  const intervalMs = options.intervalMs ?? AUTOSAVE_INTERVAL_MS;
  const setIntervalFn = options.setIntervalFn ?? setInterval;
  const clearIntervalFn = options.clearIntervalFn ?? clearInterval;

  let timer: ReturnType<typeof setInterval> | null = null;
  let saving = false;

  async function saveNow(): Promise<boolean> {
    if (saving) return false;
    const world = options.getWorld();
    if (!world) return false;

    saving = true;
    try {
      await save(world);
      return true;
    } catch (error) {
      options.onError?.(error);
      return false;
    } finally {
      saving = false;
    }
  }

  return {
    /** Start the five-minute wall-clock interval while the game session is active. */
    start(): void {
      if (timer !== null) return;
      timer = setIntervalFn(() => {
        void saveNow();
      }, intervalMs);
    },

    /** Stop periodic saves, e.g. when leaving the active game session. */
    stop(): void {
      if (timer === null) return;
      clearIntervalFn(timer);
      timer = null;
    },

    /** Save after important events, using exactly the same write path as autosave. */
    saveAfterImportantEvent: saveNow,

    /** Save on explicit player request, using the same current-world record. */
    saveManually: saveNow,

    get isRunning(): boolean {
      return timer !== null;
    },

    get isSaving(): boolean {
      return saving;
    },
  };
}
