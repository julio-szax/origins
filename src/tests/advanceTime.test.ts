import { describe, expect, it } from 'vitest';
import { advanceTime } from '../engine/advanceTime';
import type { SimulationSystem, World } from '../types/world';

const world: World = {
  id: 'test-world',
  currentTimeMinutes: 0,
  calendarOriginIso: '2026-01-01T00:00:00.000Z',
  settings: { interruptionSensitivity: 'critical-and-important', difficultyPreset: 'normal' },
};

describe('advanceTime', () => {
  it('advances a fixed duration in simulation steps', () => {
    const result = advanceTime(world, { type: 'duration', durationMinutes: 125 });
    expect(result.world.currentTimeMinutes).toBe(125);
    expect(result.advancedMinutes).toBe(125);
    expect(result.stopReason).toBe('duration-complete');
  });

  it('does not advance when the target time is in the past', () => {
    const alreadyAdvanced = { ...world, currentTimeMinutes: 100 };
    const result = advanceTime(alreadyAdvanced, { type: 'until-time', targetTimeMinutes: 50 });
    expect(result.advancedMinutes).toBe(0);
    expect(result.stopReason).toBe('target-time-reached');
  });

  it('stops at a target world-time minute', () => {
    const result = advanceTime(world, { type: 'until-time', targetTimeMinutes: 90 });
    expect(result.world.currentTimeMinutes).toBe(90);
    expect(result.stopReason).toBe('target-time-reached');
  });

  it('stops when a supplied condition becomes true', () => {
    const result = advanceTime(world, {
      type: 'until-condition',
      maxDurationMinutes: 300,
      condition: (current) => current.currentTimeMinutes >= 120,
    });
    expect(result.advancedMinutes).toBe(120);
    expect(result.stopReason).toBe('condition-met');
  });

  it('stops at the maximum duration when the condition never becomes true', () => {
    const result = advanceTime(world, {
      type: 'until-condition',
      maxDurationMinutes: 75,
      condition: () => false,
    });
    expect(result.advancedMinutes).toBe(75);
    expect(result.stopReason).toBe('max-duration-reached');
  });

  it('stops for a critical signal and preserves the elapsed step', () => {
    const system: SimulationSystem = {
      id: 'test-critical',
      simulate: () => ({
        world,
        signals: [{ severity: 'critical', message: 'Critical event', source: 'test-critical' }],
      }),
    };
    const result = advanceTime(world, { type: 'duration', durationMinutes: 240 }, { systems: [system] });
    expect(result.advancedMinutes).toBe(60);
    expect(result.stopReason).toBe('interruption');
    expect(result.interruptions[0]?.severity).toBe('critical');
  });

  it('stops for important signals when the world setting allows it', () => {
    const system: SimulationSystem = {
      id: 'test-important',
      simulate: () => ({
        world,
        signals: [{ severity: 'important', message: 'Important event', source: 'test-important' }],
      }),
    };
    const result = advanceTime(world, { type: 'duration', durationMinutes: 120 }, { systems: [system] });
    expect(result.stopReason).toBe('interruption');
    expect(result.interruptions[0]?.severity).toBe('important');
  });

  it('does not stop for important signals at critical-only sensitivity', () => {
    const criticalOnlyWorld: World = {
      ...world,
      settings: { ...world.settings, interruptionSensitivity: 'critical-only' },
    };
    const system: SimulationSystem = {
      id: 'test-important',
      simulate: () => ({
        world: criticalOnlyWorld,
        signals: [{ severity: 'important', message: 'Important event', source: 'test-important' }],
      }),
    };
    const result = advanceTime(criticalOnlyWorld, { type: 'duration', durationMinutes: 120 }, { systems: [system] });
    expect(result.stopReason).toBe('duration-complete');
    expect(result.summary).toHaveLength(2);
  });

  it('collects routine signals in the summary without interrupting', () => {
    const system: SimulationSystem = {
      id: 'test-routine',
      simulate: () => ({
        world,
        signals: [{ severity: 'routine', message: 'Routine event', source: 'test-routine' }],
      }),
    };
    const result = advanceTime(world, { type: 'duration', durationMinutes: 120 }, { systems: [system] });
    expect(result.stopReason).toBe('duration-complete');
    expect(result.summary).toHaveLength(2);
    expect(result.interruptions).toHaveLength(0);
  });

  it('runs registered systems in order for each step', () => {
    const order: string[] = [];
    const systems: SimulationSystem[] = ['first', 'second'].map((id) => ({
      id,
      simulate: ({ world: current }) => {
        order.push(id);
        return { world: current };
      },
    }));
    advanceTime(world, { type: 'duration', durationMinutes: 61 }, { systems });
    expect(order).toEqual(['first', 'second', 'first', 'second']);
  });

  it('respects a configured simulation step size', () => {
    const result = advanceTime(world, { type: 'duration', durationMinutes: 90 }, { stepMinutes: 30 });
    expect(result.advancedMinutes).toBe(90);
    expect(result.world.currentTimeMinutes).toBe(90);
  });

  it('rejects invalid step sizes and negative durations', () => {
    expect(() => advanceTime(world, { type: 'duration', durationMinutes: -1 })).toThrow();
    expect(() => advanceTime(world, { type: 'duration', durationMinutes: 1 }, { stepMinutes: 0 })).toThrow();
  });

  it('returns without advancing when a condition is already met', () => {
    const result = advanceTime(world, {
      type: 'until-condition',
      maxDurationMinutes: 60,
      condition: () => true,
    });
    expect(result.advancedMinutes).toBe(0);
    expect(result.stopReason).toBe('condition-met');
  });
});
