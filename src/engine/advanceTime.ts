import type { TimeAdvanceRequest, InterruptionSignal, TimeInterval } from '../types/time';
import type { SimulationSystem, World } from '../types/world';

export type AdvanceStopReason =
  | 'duration-complete'
  | 'target-time-reached'
  | 'condition-met'
  | 'max-duration-reached'
  | 'interruption';

export interface AdvanceTimeOptions {
  systems?: SimulationSystem[];
  stepMinutes?: number;
}

export interface AdvanceTimeResult {
  world: World;
  advancedMinutes: number;
  stopReason: AdvanceStopReason;
  interruptions: InterruptionSignal[];
  summary: InterruptionSignal[];
}

const DEFAULT_STEP_MINUTES = 60;

function validateWorld(world: World): void {
  if (!Number.isInteger(world.currentTimeMinutes) || world.currentTimeMinutes < 0) {
    throw new Error('World time must be a non-negative integer.');
  }
}

function validatePositiveInteger(value: number, name: string): void {
  if (!Number.isInteger(value) || value <= 0) throw new Error(`${name} must be a positive integer.`);
}

function shouldInterrupt(world: World, signals: InterruptionSignal[]): InterruptionSignal[] {
  return signals.filter((signal) =>
    signal.severity === 'critical' ||
    (signal.severity === 'important' && world.settings.interruptionSensitivity === 'critical-and-important'),
  );
}

export function advanceTime(
  initialWorld: World,
  request: TimeAdvanceRequest,
  options: AdvanceTimeOptions = {},
): AdvanceTimeResult {
  validateWorld(initialWorld);
  const stepMinutes = options.stepMinutes ?? DEFAULT_STEP_MINUTES;
  validatePositiveInteger(stepMinutes, 'stepMinutes');

  let requestedMinutes: number;
  let stopReasonWhenComplete: AdvanceStopReason;
  let condition: ((world: World) => boolean) | undefined;

  if (request.type === 'duration') {
    if (!Number.isInteger(request.durationMinutes) || request.durationMinutes < 0) {
      throw new Error('durationMinutes must be a non-negative integer.');
    }
    requestedMinutes = request.durationMinutes;
    stopReasonWhenComplete = 'duration-complete';
  } else if (request.type === 'until-time') {
    if (!Number.isInteger(request.targetTimeMinutes) || request.targetTimeMinutes < 0) {
      throw new Error('targetTimeMinutes must be a non-negative integer.');
    }
    requestedMinutes = Math.max(0, request.targetTimeMinutes - initialWorld.currentTimeMinutes);
    stopReasonWhenComplete = 'target-time-reached';
  } else {
    validatePositiveInteger(request.maxDurationMinutes, 'maxDurationMinutes');
    requestedMinutes = request.maxDurationMinutes;
    stopReasonWhenComplete = 'max-duration-reached';
    condition = request.condition;
  }

  let world = initialWorld;
  let advancedMinutes = 0;
  const interruptions: InterruptionSignal[] = [];
  const summary: InterruptionSignal[] = [];

  if (condition?.(world)) {
    return { world, advancedMinutes, stopReason: 'condition-met', interruptions, summary };
  }

  while (advancedMinutes < requestedMinutes) {
    const durationMinutes = Math.min(stepMinutes, requestedMinutes - advancedMinutes);
    const startTimeMinutes = world.currentTimeMinutes;
    const endTimeMinutes = startTimeMinutes + durationMinutes;
    const interval: TimeInterval = { startTimeMinutes, endTimeMinutes, durationMinutes };
    const stepSignals: InterruptionSignal[] = [];

    for (const system of options.systems ?? []) {
      const result = system.simulate({ world, interval });
      world = result.world;
      if (result.signals) stepSignals.push(...result.signals);
    }

    world = { ...world, currentTimeMinutes: endTimeMinutes };
    advancedMinutes += durationMinutes;

    const stoppingSignals = shouldInterrupt(world, stepSignals);
    const nonStoppingSignals = stepSignals.filter((signal) => !stoppingSignals.includes(signal));
    interruptions.push(...stoppingSignals);
    summary.push(...nonStoppingSignals);

    if (stoppingSignals.length > 0) {
      return { world, advancedMinutes, stopReason: 'interruption', interruptions, summary };
    }
    if (condition?.(world)) {
      return { world, advancedMinutes, stopReason: 'condition-met', interruptions, summary };
    }
  }

  return { world, advancedMinutes, stopReason: stopReasonWhenComplete, interruptions, summary };
}
