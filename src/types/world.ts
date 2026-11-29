import type { InterruptionSignal, TimeInterval } from './time';

export type InterruptionSensitivity = 'critical-only' | 'critical-and-important';

export interface WorldSettings {
  interruptionSensitivity: InterruptionSensitivity;
  permadeath: boolean;
}

export interface World {
  id: string;
  currentTimeMinutes: number;
  settings: WorldSettings;
  /** IDs of action continuations already consumed by this world. Persist with the world. */
  consumedContinuationIds?: string[];
}

export interface SimulationSystemResult {
  world: World;
  signals?: InterruptionSignal[];
}

export interface SimulationSystem {
  id: string;
  simulate(input: { world: World; interval: TimeInterval }): SimulationSystemResult;
}
