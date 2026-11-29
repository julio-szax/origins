import { advanceTime } from './advanceTime';
import type {
  ActionContinuation,
  ActionDefinition,
  ActionExecutionOptions,
  ActionExecutionResult,
  ActionExecutionStatus,
  PreparedAction,
} from '../types/action';
import type { AdvanceTimeResult } from './advanceTime';
import type { World } from '../types/world';

function validatePositiveMinutes(value: number, label: string): void {
  if (!Number.isInteger(value) || !Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive integer number of minutes.`);
  }
}

function validateAction<Context, Outcome>(action: ActionDefinition<Context, Outcome>): void {
  if (!action.id.trim()) throw new Error('Action id is required.');
  if (!action.name.trim()) throw new Error('Action name is required.');
}

function canonicalJson(value: unknown, ancestors = new Set<object>()): string {
  if (value === null) return 'null';
  if (typeof value === 'string' || typeof value === 'boolean') return JSON.stringify(value);
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new Error('Action data must contain only finite numbers.');
    return JSON.stringify(value);
  }
  if (typeof value !== 'object') {
    throw new Error('Action data must be JSON-serializable.');
  }
  if (ancestors.has(value)) throw new Error('Action data must not contain circular references.');
  ancestors.add(value);
  let result: string;
  if (Array.isArray(value)) {
    result = `[${value.map((item) => canonicalJson(item, ancestors)).join(',')}]`;
  } else {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new Error('Action data must contain only plain objects and arrays.');
    }
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b));
    result = `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item, ancestors)}`).join(',')}}`;
  }
  ancestors.delete(value);
  return result;
}

function cloneJson<T>(value: T): T {
  return JSON.parse(canonicalJson(value)) as T;
}

function fingerprint(value: unknown): string {
  return canonicalJson(value);
}

function createContinuationId(): string {
  const cryptoApi = globalThis.crypto;
  if (typeof cryptoApi?.randomUUID === 'function') return cryptoApi.randomUUID();
  return `continuation-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function validateWorld(world: World): void {
  if (!world.id.trim()) throw new Error('World id is required.');
  if (!Number.isInteger(world.currentTimeMinutes) || world.currentTimeMinutes < 0) {
    throw new Error('World time must be a non-negative integer.');
  }
  if (world.consumedContinuationIds !== undefined &&
      (!Array.isArray(world.consumedContinuationIds) ||
        world.consumedContinuationIds.some((id) => typeof id !== 'string' || !id.trim()))) {
    throw new Error('World consumed continuation IDs are invalid.');
  }
}

export function prepareAction<Context, Outcome>(
  world: World,
  action: ActionDefinition<Context, Outcome>,
  context: Context,
): PreparedAction<Context> {
  validateAction(action);
  validateWorld(world);
  const contextSnapshot = cloneJson(context);
  const estimatedDurationMinutes = action.estimateDurationMinutes({ world, context: contextSnapshot });
  validatePositiveMinutes(estimatedDurationMinutes, 'Estimated duration');
  return {
    actionId: action.id,
    actionName: action.name,
    context: contextSnapshot,
    contextFingerprint: fingerprint(contextSnapshot),
    estimatedDurationMinutes,
    preparedAtTimeMinutes: world.currentTimeMinutes,
    preparedWorldFingerprint: fingerprint(world),
  };
}

function calculateActualDuration<Context, Outcome>(
  world: World,
  action: ActionDefinition<Context, Outcome>,
  context: Context,
  estimatedDurationMinutes: number,
  seed: string | number,
): { actualDurationMinutes: number; variationReasons: string[] } {
  let multiplier = 1;
  const variationReasons: string[] = [];
  for (const modifier of action.durationModifiers ?? []) {
    if (!modifier.id.trim()) throw new Error('Duration modifier id is required.');
    const result = modifier.apply({ world, context, estimatedDurationMinutes, seed });
    if (!Number.isFinite(result.multiplier) || result.multiplier <= 0) {
      throw new Error(`Duration modifier ${modifier.id} must return a positive finite multiplier.`);
    }
    multiplier *= result.multiplier;
    if (!Number.isFinite(multiplier) || multiplier <= 0) {
      throw new Error('Combined duration modifiers must produce a positive finite multiplier.');
    }
    if (result.multiplier !== 1 && result.reason?.trim()) variationReasons.push(result.reason.trim());
  }

  const actualDurationMinutes = Math.max(1, Math.round(estimatedDurationMinutes * multiplier));
  validatePositiveMinutes(actualDurationMinutes, 'Actual duration');
  return { actualDurationMinutes, variationReasons };
}

function makeResult<Context, Outcome>(input: {
  action: ActionDefinition<Context, Outcome>;
  worldAfter: World;
  worldId: string;
  context: Context;
  seed: string | number;
  estimatedDurationMinutes: number;
  actualDurationMinutes: number;
  elapsedBeforeMinutes: number;
  advancedMinutes: number;
  variationReasons: string[];
  advanceResult: AdvanceTimeResult;
}): ActionExecutionResult<Context, Outcome> {
  const elapsedMinutes = Math.min(
    input.actualDurationMinutes,
    input.elapsedBeforeMinutes + input.advancedMinutes,
  );
  const progressFraction = Math.min(1, elapsedMinutes / input.actualDurationMinutes);
  const completed = progressFraction >= 1;

  // resolve() is a pure projection: it must not mutate world state or apply persistent effects.
  const resolved = input.action.resolve({
    worldAfter: input.worldAfter,
    context: input.context,
    seed: input.seed,
    estimatedDurationMinutes: input.estimatedDurationMinutes,
    actualDurationMinutes: input.actualDurationMinutes,
    elapsedMinutes,
    progressFraction,
    completed,
  });

  const canContinue = !completed && input.advanceResult.stopReason === 'interruption' && input.action.resumable;
  let status: ActionExecutionStatus;
  if (completed) status = 'completed';
  else if (canContinue) status = 'interrupted';
  else status = 'partial';

  const continuation: ActionContinuation<Context> | undefined = canContinue
    ? {
      continuationId: createContinuationId(),
      worldId: input.worldId,
      actionId: input.action.id,
      context: cloneJson(input.context),
      seed: input.seed,
      estimatedDurationMinutes: input.estimatedDurationMinutes,
      actualDurationMinutes: input.actualDurationMinutes,
      elapsedMinutes,
      variationReasons: [...input.variationReasons],
    }
    : undefined;

  return {
    actionId: input.action.id,
    actionName: input.action.name,
    status,
    world: input.worldAfter,
    estimatedDurationMinutes: input.estimatedDurationMinutes,
    actualDurationMinutes: input.actualDurationMinutes,
    advancedMinutes: input.advancedMinutes,
    elapsedMinutes,
    progressFraction,
    variationReasons: input.variationReasons,
    outcome: resolved.outcome,
    narrative: resolved.narrative,
    stopReason: input.advanceResult.stopReason,
    interruptions: input.advanceResult.interruptions,
    summary: input.advanceResult.summary,
    continuation,
  };
}

export function confirmAction<Context, Outcome>(
  world: World,
  prepared: PreparedAction<Context>,
  action: ActionDefinition<Context, Outcome>,
  options: ActionExecutionOptions = {},
): ActionExecutionResult<Context, Outcome> {
  validateAction(action);
  validateWorld(world);
  if (prepared.actionId !== action.id) throw new Error('Prepared action does not match this action definition.');
  if (prepared.preparedAtTimeMinutes !== world.currentTimeMinutes ||
      prepared.preparedWorldFingerprint !== fingerprint(world)) {
    throw new Error('Action preview is stale; prepare it again before confirming.');
  }
  validatePositiveMinutes(prepared.estimatedDurationMinutes, 'Estimated duration');
  if (fingerprint(prepared.context) !== prepared.contextFingerprint) {
    throw new Error('Prepared action context changed; prepare the action again.');
  }

  const context = cloneJson(prepared.context);
  const seed = options.seed ?? 0;
  const { actualDurationMinutes, variationReasons } = calculateActualDuration(
    world,
    action,
    context,
    prepared.estimatedDurationMinutes,
    seed,
  );
  const advanceResult = advanceTime(
    world,
    { type: 'duration', durationMinutes: actualDurationMinutes },
    { systems: options.systems, stepMinutes: options.stepMinutes },
  );

  return makeResult({
    action,
    worldAfter: advanceResult.world,
    worldId: world.id,
    context,
    seed,
    estimatedDurationMinutes: prepared.estimatedDurationMinutes,
    actualDurationMinutes,
    elapsedBeforeMinutes: 0,
    advancedMinutes: advanceResult.advancedMinutes,
    variationReasons,
    advanceResult,
  });
}

export function resumeAction<Context, Outcome>(
  world: World,
  continuation: ActionContinuation<Context>,
  action: ActionDefinition<Context, Outcome>,
  options: Omit<ActionExecutionOptions, 'seed'> = {},
): ActionExecutionResult<Context, Outcome> {
  validateAction(action);
  validateWorld(world);
  if (!continuation.continuationId.trim()) throw new Error('Continuation id is required.');
  if (continuation.worldId !== world.id) throw new Error('Continuation belongs to a different world.');
  if (world.consumedContinuationIds?.includes(continuation.continuationId)) {
    throw new Error('Continuation has already been consumed.');
  }
  if (continuation.actionId !== action.id) throw new Error('Continuation does not belong to this action.');
  if (!action.resumable) throw new Error('This action cannot be resumed.');
  if (typeof continuation.seed !== 'string' && typeof continuation.seed !== 'number') {
    throw new Error('Continuation seed is invalid.');
  }
  if (typeof continuation.seed === 'number' && !Number.isFinite(continuation.seed)) {
    throw new Error('Continuation seed is invalid.');
  }
  if (!Array.isArray(continuation.variationReasons) ||
      continuation.variationReasons.some((reason) => typeof reason !== 'string')) {
    throw new Error('Continuation variation reasons are invalid.');
  }
  validatePositiveMinutes(continuation.estimatedDurationMinutes, 'Estimated duration');
  validatePositiveMinutes(continuation.actualDurationMinutes, 'Actual duration');
  if (!Number.isInteger(continuation.elapsedMinutes) || continuation.elapsedMinutes < 0 ||
      continuation.elapsedMinutes > continuation.actualDurationMinutes) {
    throw new Error('Continuation elapsed time is invalid.');
  }
  const context = cloneJson(continuation.context);

  const remainingMinutes = continuation.actualDurationMinutes - continuation.elapsedMinutes;
  const advanceResult = advanceTime(
    world,
    { type: 'duration', durationMinutes: remainingMinutes },
    { systems: options.systems, stepMinutes: options.stepMinutes },
  );
  const worldAfter = {
    ...advanceResult.world,
    consumedContinuationIds: [
      ...(advanceResult.world.consumedContinuationIds ?? []),
      continuation.continuationId,
    ],
  };

  return makeResult({
    action,
    worldAfter,
    worldId: world.id,
    context,
    seed: continuation.seed,
    estimatedDurationMinutes: continuation.estimatedDurationMinutes,
    actualDurationMinutes: continuation.actualDurationMinutes,
    elapsedBeforeMinutes: continuation.elapsedMinutes,
    advancedMinutes: advanceResult.advancedMinutes,
    variationReasons: [...continuation.variationReasons],
    advanceResult,
  });
}

export function cancelPreparedAction<Context>(
  world: World,
  prepared: PreparedAction<Context>,
): ActionExecutionResult<Context, never> {
  return {
    actionId: prepared.actionId,
    actionName: prepared.actionName,
    status: 'cancelled',
    world,
    estimatedDurationMinutes: prepared.estimatedDurationMinutes,
    actualDurationMinutes: 0,
    advancedMinutes: 0,
    elapsedMinutes: 0,
    progressFraction: 0,
    variationReasons: [],
    narrative: 'Action cancelled before confirmation.',
    interruptions: [],
    summary: [],
  };
}
