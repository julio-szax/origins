import type { WorldTimeMinutes, AdvanceStopReason, InterruptionSignal } from './time';
import type { SimulationSystem, World } from './world';

export interface ActionDurationModifier<Context> {
  id: string;
  apply(input: {
    world: World;
    context: Context;
    estimatedDurationMinutes: number;
    seed: string | number;
  }): { multiplier: number; reason?: string };
}

export interface ActionDefinition<Context, Outcome> {
  id: string;
  name: string;
  estimateDurationMinutes(input: { world: World; context: Context }): number;
  durationModifiers?: ActionDurationModifier<Context>[];
  resumable: boolean;
  resolve(input: {
    worldAfter: World;
    context: Context;
    seed: string | number;
    estimatedDurationMinutes: number;
    actualDurationMinutes: number;
    elapsedMinutes: number;
    progressFraction: number;
    completed: boolean;
  }): { outcome: Outcome; narrative: string };
}

export interface PreparedAction<Context> {
  actionId: string;
  actionName: string;
  context: Context;
  contextFingerprint: string;
  estimatedDurationMinutes: number;
  preparedAtTimeMinutes: WorldTimeMinutes;
  /** Fingerprint of the world at preparation time, used to reject stale previews. */
  preparedWorldFingerprint: string;
}

export interface ActionContinuation<Context> {
  continuationId: string;
  worldId: string;
  actionId: string;
  context: Context;
  seed: string | number;
  estimatedDurationMinutes: number;
  actualDurationMinutes: number;
  elapsedMinutes: number;
  variationReasons: string[];
}

export type ActionExecutionStatus = 'completed' | 'interrupted' | 'partial' | 'cancelled';

export interface ActionExecutionOptions {
  systems?: SimulationSystem[];
  stepMinutes?: number;
  seed?: string | number;
}

export interface ActionExecutionResult<Context, Outcome> {
  actionId: string;
  actionName: string;
  status: ActionExecutionStatus;
  world: World;
  estimatedDurationMinutes: number;
  actualDurationMinutes: number;
  advancedMinutes: number;
  elapsedMinutes: number;
  progressFraction: number;
  variationReasons: string[];
  outcome?: Outcome;
  narrative: string;
  stopReason?: AdvanceStopReason;
  interruptions: InterruptionSignal[];
  summary: InterruptionSignal[];
  continuation?: ActionContinuation<Context>;
}
