import { describe, expect, it } from 'vitest';
import {
  cancelPreparedAction,
  confirmAction,
  prepareAction,
  resumeAction,
} from '../engine/performAction';
import type {
  ActionDefinition,
  ActionDurationModifier,
  ActionContinuation,
} from '../types/action';
import type { SimulationSystem, World } from '../types/world';
import { neutralTestAction } from '../systems/actions/testAction';

const world: World = {
  id: 'action-world',
  currentTimeMinutes: 120,
  settings: { interruptionSensitivity: 'critical-and-important', permadeath: false },
};

interface Context {
  task: string;
}

interface Outcome {
  completed: boolean;
  progress: number;
  task: string;
}

const action: ActionDefinition<Context, Outcome> = {
  id: 'test-action',
  name: 'Test action',
  estimateDurationMinutes: () => 20,
  resumable: true,
  resolve: ({ context, completed, progressFraction }) => ({
    outcome: { completed, progress: progressFraction, task: context.task },
    narrative: completed
      ? `Finished ${context.task}.`
      : `Paused ${context.task} at ${Math.round(progressFraction * 100)}%.`,
  }),
};

const interruptionAtStart: SimulationSystem = {
  id: 'interrupt-at-start',
  simulate: ({ world: current, interval }) => ({
    world: current,
    signals: interval.startTimeMinutes === 120
      ? [{ severity: 'critical', message: 'Stop now', source: 'test', atTimeMinutes: interval.endTimeMinutes }]
      : undefined,
  }),
};

describe('action preparation and confirmation', () => {
  it('prepares an estimated duration without advancing time', () => {
    const prepared = prepareAction(world, action, { task: 'study' });
    expect(prepared.estimatedDurationMinutes).toBe(20);
    expect(prepared.preparedAtTimeMinutes).toBe(120);
    expect(world.currentTimeMinutes).toBe(120);
  });

  it('applies deterministic duration modifiers at confirmation', () => {
    const modifier: ActionDurationModifier<Context> = {
      id: 'test-factor',
      apply: ({ seed }) => ({ multiplier: seed === 'slow' ? 1.5 : 1, reason: 'Extra preparation' }),
    };
    const modifiedAction = { ...action, durationModifiers: [modifier] };
    const prepared = prepareAction(world, modifiedAction, { task: 'study' });
    const result = confirmAction(world, prepared, modifiedAction, { seed: 'slow' });
    expect(result.estimatedDurationMinutes).toBe(20);
    expect(result.actualDurationMinutes).toBe(30);
    expect(result.advancedMinutes).toBe(30);
    expect(result.variationReasons).toEqual(['Extra preparation']);
  });

  it('finishes and returns the immediate result after advancing the world', () => {
    const prepared = prepareAction(world, action, { task: 'study' });
    const result = confirmAction(world, prepared, action);
    expect(result.status).toBe('completed');
    expect(result.world.currentTimeMinutes).toBe(140);
    expect(result.progressFraction).toBe(1);
    expect(result.outcome?.completed).toBe(true);
    expect(result.narrative).toBe('Finished study.');
  });

  it('runs the neutral example action without gameplay effects', () => {
    const prepared = prepareAction(world, neutralTestAction, { description: 'wait' });
    const result = confirmAction(world, prepared, neutralTestAction);
    expect(result.actualDurationMinutes).toBe(30);
    expect(result.world.currentTimeMinutes).toBe(150);
    expect(result.outcome?.completed).toBe(true);
    expect(result.narrative).toContain('concluída');
  });

  it('rejects a stale preview if world time changed before confirmation', () => {
    const prepared = prepareAction(world, action, { task: 'study' });
    const laterWorld = { ...world, currentTimeMinutes: 121 };
    expect(() => confirmAction(laterWorld, prepared, action)).toThrow();
  });

  it('rejects invalid estimates and duration multipliers', () => {
    const invalidAction = { ...action, estimateDurationMinutes: () => 0 };
    expect(() => prepareAction(world, invalidAction, { task: 'study' })).toThrow();
    const invalidModifier: ActionDurationModifier<Context> = {
      id: 'invalid-factor',
      apply: () => ({ multiplier: 0 }),
    };
    const prepared = prepareAction(world, action, { task: 'study' });
    expect(() => confirmAction(world, prepared, { ...action, durationModifiers: [invalidModifier] })).toThrow();
  });

  it('cancels without advancing time or applying an outcome', () => {
    const prepared = prepareAction(world, action, { task: 'study' });
    const result = cancelPreparedAction(world, prepared);
    expect(result.status).toBe('cancelled');
    expect(result.world.currentTimeMinutes).toBe(120);
    expect(result.advancedMinutes).toBe(0);
    expect(result.actualDurationMinutes).toBe(0);
    expect(result.outcome).toBeUndefined();
  });
});

describe('action interruption and continuation', () => {
  it('collects non-interrupting important signals in the action summary', () => {
    const criticalOnlyWorld = {
      ...world,
      settings: { ...world.settings, interruptionSensitivity: 'critical-only' as const },
    };
    const importantSystem: SimulationSystem = {
      id: 'important-action-signal',
      simulate: ({ world: current, interval }) => ({
        world: current,
        signals: [{ severity: 'important', message: 'Notice', source: 'test', atTimeMinutes: interval.endTimeMinutes }],
      }),
    };
    const prepared = prepareAction(criticalOnlyWorld, action, { task: 'study' });
    const result = confirmAction(criticalOnlyWorld, prepared, action, { systems: [importantSystem] });
    expect(result.status).toBe('completed');
    expect(result.summary).toHaveLength(1);
    expect(result.interruptions).toHaveLength(0);
  });

  it('preserves elapsed time and partial progress when interrupted', () => {
    const prepared = prepareAction(world, action, { task: 'study' });
    const result = confirmAction(world, prepared, action, {
      systems: [interruptionAtStart],
      stepMinutes: 10,
      seed: 'keep-seed',
    });
    expect(result.status).toBe('interrupted');
    expect(result.advancedMinutes).toBe(10);
    expect(result.world.currentTimeMinutes).toBe(130);
    expect(result.progressFraction).toBe(0.5);
    expect(result.continuation?.elapsedMinutes).toBe(10);
    expect(result.continuation?.seed).toBe('keep-seed');
    expect(result.outcome?.completed).toBe(false);
    expect(result.interruptions[0]?.severity).toBe('critical');
  });

  it('resumes a resumable action using the original duration and seed', () => {
    const prepared = prepareAction(world, action, { task: 'study' });
    const first = confirmAction(world, prepared, action, {
      systems: [interruptionAtStart],
      stepMinutes: 10,
      seed: 'keep-seed',
    });
    const continuation = first.continuation as ActionContinuation<Context>;
    const resumed = resumeAction(first.world, continuation, action, { stepMinutes: 10 });
    expect(resumed.status).toBe('completed');
    expect(resumed.estimatedDurationMinutes).toBe(20);
    expect(resumed.actualDurationMinutes).toBe(20);
    expect(resumed.advancedMinutes).toBe(10);
    expect(resumed.world.currentTimeMinutes).toBe(140);
    expect(resumed.progressFraction).toBe(1);
    expect(resumed.outcome?.completed).toBe(true);
  });

  it('returns partial status for an interrupted action that cannot resume', () => {
    const nonResumable = { ...action, resumable: false };
    const prepared = prepareAction(world, nonResumable, { task: 'study' });
    const result = confirmAction(world, prepared, nonResumable, {
      systems: [interruptionAtStart],
      stepMinutes: 10,
    });
    expect(result.status).toBe('partial');
    expect(result.progressFraction).toBe(0.5);
    expect(result.continuation).toBeUndefined();
  });

  it('validates continuation ownership', () => {
    const prepared = prepareAction(world, action, { task: 'study' });
    const first = confirmAction(world, prepared, action, {
      systems: [interruptionAtStart],
      stepMinutes: 10,
    });
    const wrongAction = { ...action, id: 'another-action' };
    expect(() => resumeAction(first.world, first.continuation as ActionContinuation<Context>, wrongAction)).toThrow();
  });

  it('does not advance time when resuming an already-complete continuation', () => {
    const continuation: ActionContinuation<Context> = {
      actionId: action.id,
      context: { task: 'study' },
      seed: 0,
      estimatedDurationMinutes: 20,
      actualDurationMinutes: 20,
      elapsedMinutes: 20,
      variationReasons: [],
    };
    const result = resumeAction(world, continuation, action);
    expect(result.status).toBe('completed');
    expect(result.advancedMinutes).toBe(0);
    expect(result.world.currentTimeMinutes).toBe(120);
  });
});
