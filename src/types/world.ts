import type { InterruptionSignal, TimeInterval } from './time';
import type { Character } from './character';

export type InterruptionSensitivity = 'critical-only' | 'critical-and-important';
export type DifficultyPreset = 'casual' | 'normal' | 'realistic' | 'extreme';

export interface WorldSettings {
  interruptionSensitivity: InterruptionSensitivity;
  difficultyPreset: DifficultyPreset;
}

export interface World {
  id: string;
  currentTimeMinutes: number;
  /** Local device date/time captured as the world's immutable minute-zero calendar origin. */
  calendarOriginIso?: string;
  settings: WorldSettings;
  /** Player character belongs to and is persisted with this world. */
  playerCharacter?: Character;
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
