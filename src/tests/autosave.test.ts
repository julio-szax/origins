import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTOSAVE_INTERVAL_MS, createAutosaveController } from '../storage/autosave';
import type { World } from '../types/world';

const world: World = {
  id: 'world-1',
  currentTimeMinutes: 10,
  settings: { interruptionSensitivity: 'critical-and-important', difficultyPreset: 'normal' },
};

afterEach(() => vi.useRealTimers());

describe('autosave controller', () => {
  it('uses a five-minute interval and does not start duplicate timers', () => {
    vi.useFakeTimers();
    const save = vi.fn().mockResolvedValue(undefined);
    const controller = createAutosaveController({ getWorld: () => world, save });

    controller.start();
    controller.start();
    expect(controller.isRunning).toBe(true);
    vi.advanceTimersByTime(AUTOSAVE_INTERVAL_MS - 1);
    expect(save).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(save).toHaveBeenCalledTimes(1);
    controller.stop();
    expect(controller.isRunning).toBe(false);
  });

  it('uses the same save operation for periodic, important-event and manual saves', async () => {
    vi.useFakeTimers();
    const save = vi.fn().mockResolvedValue(undefined);
    const controller = createAutosaveController({ getWorld: () => world, save });
    controller.start();
    await controller.saveAfterImportantEvent();
    await controller.saveManually();
    vi.advanceTimersByTime(AUTOSAVE_INTERVAL_MS);
    await Promise.resolve();
    expect(save).toHaveBeenCalledTimes(3);
    expect(save).toHaveBeenNthCalledWith(1, world);
    expect(save).toHaveBeenNthCalledWith(2, world);
    expect(save).toHaveBeenNthCalledWith(3, world);
    controller.stop();
  });

  it('does not save when no world is active', async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const controller = createAutosaveController({ getWorld: () => null, save });
    expect(await controller.saveManually()).toBe(false);
    expect(save).not.toHaveBeenCalled();
  });

  it('prevents overlapping writes and reports failures without throwing', async () => {
    let finish!: () => void;
    const pending = new Promise<void>((resolve) => { finish = resolve; });
    const save = vi.fn(() => pending);
    const onError = vi.fn();
    const controller = createAutosaveController({ getWorld: () => world, save, onError });

    const first = controller.saveManually();
    expect(controller.isSaving).toBe(true);
    expect(await controller.saveAfterImportantEvent()).toBe(false);
    finish();
    expect(await first).toBe(true);
    expect(save).toHaveBeenCalledTimes(1);

    const failure = new Error('storage unavailable');
    const failing = createAutosaveController({
      getWorld: () => world,
      save: vi.fn().mockRejectedValue(failure),
      onError,
    });
    expect(await failing.saveManually()).toBe(false);
    expect(onError).toHaveBeenCalledWith(failure);
  });
});
