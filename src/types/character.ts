import type { WorldTimeMinutes } from './time';

export type CharacterCreationMode = 'manual' | 'random' | 'partial';

export type LifeStage =
  | 'newborn'
  | 'early-childhood'
  | 'child'
  | 'adolescent'
  | 'young-adult'
  | 'adult'
  | 'middle-age'
  | 'senior';

export interface PersonalityTraits {
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  emotionalStability: number;
}

export type AttributeKey =
  | 'intelligence'
  | 'memory'
  | 'creativity'
  | 'selfControl'
  | 'empathy'
  | 'strength'
  | 'endurance'
  | 'agility'
  | 'coordination'
  | 'perception';

export type AttributeValues = Record<AttributeKey, number>;

export type AttributeGroup = 'intellect' | 'psyche' | 'physical' | 'motor';

export interface CharacterInterest {
  id: string;
  label: string;
  /** Interest intensity: 0 means no current interest; 100 means extremely strong. */
  value: number;
  /** Extensible grouping label; the game does not restrict interest categories. */
  category?: string;
}

export interface AttributePerformanceModifier {
  id: string;
  attribute: AttributeKey;
  /** Additive points applied to performance, never to the permanent attribute. */
  value: number;
  reason: string;
  startsAtMinutes: WorldTimeMinutes;
  /** Omit for a modifier with no scheduled expiration. */
  expiresAtMinutes?: WorldTimeMinutes;
}

export interface GeneticProfile {
  /** Heritable predispositions for the ten character attributes. */
  attributes: AttributeValues;
}

export type GeneticParentSource = 'existing' | 'generated';

export interface CharacterGenetics {
  /** The offspring's inherited profile after natural variation. */
  attributes: AttributeValues;
  /** Which biological parent's value was selected for each inherited attribute. */
  inheritedFrom: Record<AttributeKey, 'mother' | 'father'>;
  parentSources: {
    mother: GeneticParentSource;
    father: GeneticParentSource;
  };
}

export interface GeneticParentInput {
  id: string;
  /** Missing profiles on legacy parents are reconstructed deterministically from their stable ID. */
  genetics?: GeneticProfile;
}

export interface CharacterDevelopment {
  /** Current lasting capacities, not temporary performance. */
  attributes: AttributeValues;
  /** Long-term development potential; intentionally separate from current capacity. */
  potential: AttributeValues;
  interests: CharacterInterest[];
  /** Temporary/contextual effects kept separate from permanent attributes. */
  performanceModifiers: AttributePerformanceModifier[];
}

export interface Character {
  id: string;
  name: string;
  birthTimeMinutes: WorldTimeMinutes;
  creationMode: CharacterCreationMode;
  personality: PersonalityTraits;
  /**
   * Optional only for compatibility with characters saved before Phase 2.
   * Every character created by the Phase 2 creation flow receives a complete profile.
   */
  development?: CharacterDevelopment;
  /** Optional only for compatibility with characters saved before genetic inheritance was introduced. */
  genetics?: CharacterGenetics;
}

export interface CharacterDevelopmentInput {
  attributes?: Partial<AttributeValues>;
  potential?: Partial<AttributeValues>;
  interests?: CharacterInterest[];
  performanceModifiers?: AttributePerformanceModifier[];
}

export interface CharacterCreationInput {
  id: string;
  name: string;
  birthTimeMinutes: WorldTimeMinutes;
  mode: CharacterCreationMode;
  seed?: string | number;
  personality?: Partial<PersonalityTraits>;
  development?: CharacterDevelopmentInput;
  geneticParents?: {
    mother?: GeneticParentInput;
    father?: GeneticParentInput;
  };
}

export interface CharacterAge {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  lifeStage: LifeStage;
}
