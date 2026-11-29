import type { WorldTimeMinutes } from './time';

export type CharacterCreationMode = 'manual' | 'random' | 'partial';

export type LifeStage =
  | 'infant'
  | 'toddler'
  | 'child'
  | 'adolescent'
  | 'young-adult'
  | 'adult'
  | 'senior'
  | 'elder';

export interface PersonalityTraits {
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  emotionalStability: number;
}

export interface Character {
  id: string;
  name: string;
  birthTimeMinutes: WorldTimeMinutes;
  creationMode: CharacterCreationMode;
  personality: PersonalityTraits;
}

export interface CharacterCreationInput {
  id: string;
  name: string;
  birthTimeMinutes: WorldTimeMinutes;
  mode: CharacterCreationMode;
  seed?: string | number;
  personality?: Partial<PersonalityTraits>;
}

export interface CharacterAge {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  lifeStage: LifeStage;
}
