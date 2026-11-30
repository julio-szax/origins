import type {
  AttributeGroup,
  AttributeKey,
  AttributePerformanceModifier,
  AttributeValues,
  CharacterDevelopment,
  CharacterDevelopmentInput,
  CharacterInterest,
} from '../../types/character';
import type { WorldTimeMinutes } from '../../types/time';

export const ATTRIBUTE_GROUPS: Readonly<Record<AttributeGroup, readonly AttributeKey[]>> = Object.freeze({
  intellect: ['intelligence', 'memory', 'creativity'],
  psyche: ['selfControl', 'empathy'],
  physical: ['strength', 'endurance'],
  motor: ['agility', 'coordination', 'perception'],
});

export const ATTRIBUTE_KEYS: readonly AttributeKey[] = Object.freeze([
  'intelligence',
  'memory',
  'creativity',
  'selfControl',
  'empathy',
  'strength',
  'endurance',
  'agility',
  'coordination',
  'perception',
]);

export type PotentialTier = 'low' | 'moderate' | 'high';

export interface GeneralAptitudes {
  intellect: number;
  psyche: number;
  physical: number;
  motor: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hashSeed(seed: string | number): number {
  const text = String(seed);
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createSeededRandom(seed: string | number): () => number {
  let state = hashSeed(seed);
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Produces varied values while making extreme values less common than middle values. */
function generateAttributeValue(random: () => number): number {
  return Math.max(1, Math.min(100, Math.round(((random() + random()) / 2) * 99) + 1));
}

function generateAttributeValues(random: () => number): AttributeValues {
  return Object.fromEntries(ATTRIBUTE_KEYS.map((key) => [key, generateAttributeValue(random)])) as AttributeValues;
}

function mergeValues(generated: AttributeValues, overrides?: Partial<AttributeValues>): AttributeValues {
  return { ...generated, ...overrides };
}

export function validateAttributeValues(value: unknown, label = 'Attributes'): asserts value is AttributeValues {
  if (!isRecord(value)) throw new Error(label + ' must be an object.');
  for (const key of ATTRIBUTE_KEYS) {
    const score = value[key];
    if (typeof score !== 'number' || !Number.isFinite(score) || score < 1 || score > 100) {
      throw new Error(label + ' ' + key + ' must be between 1 and 100.');
    }
  }
}

export function validateCharacterInterest(value: unknown): asserts value is CharacterInterest {
  if (!isRecord(value) || typeof value.id !== 'string' || !value.id.trim()) {
    throw new Error('Interest id is required.');
  }
  if (typeof value.label !== 'string' || !value.label.trim()) {
    throw new Error('Interest label is required.');
  }
  if (typeof value.value !== 'number' || !Number.isFinite(value.value) || value.value < 0 || value.value > 100) {
    throw new Error('Interest value must be between 0 and 100.');
  }
  if (value.category !== undefined && (typeof value.category !== 'string' || !value.category.trim())) {
    throw new Error('Interest category must be a non-empty string when provided.');
  }
}

export function validatePerformanceModifier(value: unknown): asserts value is AttributePerformanceModifier {
  if (!isRecord(value) || typeof value.id !== 'string' || !value.id.trim()) {
    throw new Error('Performance modifier id is required.');
  }
  if (typeof value.attribute !== 'string' || !ATTRIBUTE_KEYS.includes(value.attribute as AttributeKey)) {
    throw new Error('Performance modifier attribute is invalid.');
  }
  if (typeof value.value !== 'number' || !Number.isFinite(value.value) || value.value < -100 || value.value > 100) {
    throw new Error('Performance modifier value must be between -100 and 100.');
  }
  if (typeof value.reason !== 'string' || !value.reason.trim()) {
    throw new Error('Performance modifier reason is required.');
  }
  if (!Number.isSafeInteger(value.startsAtMinutes)) {
    throw new Error('Performance modifier start time must be an integer.');
  }
  if (value.expiresAtMinutes !== undefined &&
      (!Number.isSafeInteger(value.expiresAtMinutes) || Number(value.expiresAtMinutes) <= Number(value.startsAtMinutes))) {
    throw new Error('Performance modifier expiration must be after its start time.');
  }
}

export function validateCharacterDevelopment(value: unknown): asserts value is CharacterDevelopment {
  if (!isRecord(value)) throw new Error('Character development must be an object.');
  validateAttributeValues(value.attributes, 'Attributes');
  validateAttributeValues(value.potential, 'Potential');
  if (!Array.isArray(value.interests)) throw new Error('Character interests must be an array.');
  const interestIds = new Set<string>();
  for (const interest of value.interests) {
    validateCharacterInterest(interest);
    if (interestIds.has(interest.id)) throw new Error('Interest IDs must be unique.');
    interestIds.add(interest.id);
  }
  if (!Array.isArray(value.performanceModifiers)) {
    throw new Error('Performance modifiers must be an array.');
  }
  const modifierIds = new Set<string>();
  for (const modifier of value.performanceModifiers) {
    validatePerformanceModifier(modifier);
    if (modifierIds.has(modifier.id)) throw new Error('Performance modifier IDs must be unique.');
    modifierIds.add(modifier.id);
  }
}

/**
 * Creates an individual, reproducible starting profile. The seed is an input to
 * character generation, not a runtime dependency or a stored progression value.
 * Explicit overrides allow later genetics/environment systems to contribute
 * without changing this domain contract.
 */
export function createCharacterDevelopment(
  seed: string | number,
  input: CharacterDevelopmentInput = {},
): CharacterDevelopment {
  const random = createSeededRandom(String(seed) + ':development');
  const generated: CharacterDevelopment = {
    attributes: generateAttributeValues(random),
    potential: generateAttributeValues(random),
    interests: [],
    performanceModifiers: [],
  };
  const development: CharacterDevelopment = {
    attributes: mergeValues(generated.attributes, input.attributes),
    potential: mergeValues(generated.potential, input.potential),
    interests: input.interests ? [...input.interests] : generated.interests,
    performanceModifiers: input.performanceModifiers ? [...input.performanceModifiers] : generated.performanceModifiers,
  };
  validateCharacterDevelopment(development);
  return development;
}

/** General aptitudes are derived from broad attribute groups and are not persisted. */
export function getGeneralAptitudes(attributes: AttributeValues): GeneralAptitudes {
  validateAttributeValues(attributes);
  const average = (keys: readonly AttributeKey[]) =>
    Math.round(keys.reduce((total, key) => total + attributes[key], 0) / keys.length);
  return {
    intellect: average(ATTRIBUTE_GROUPS.intellect),
    psyche: average(ATTRIBUTE_GROUPS.psyche),
    physical: average(ATTRIBUTE_GROUPS.physical),
    motor: average(ATTRIBUTE_GROUPS.motor),
  };
}

export function getPotentialTier(potential: number): PotentialTier {
  if (!Number.isFinite(potential) || potential < 1 || potential > 100) {
    throw new Error('Potential must be between 1 and 100.');
  }
  if (potential <= 33) return 'low';
  if (potential <= 66) return 'moderate';
  return 'high';
}

/** Returns current performance after active modifiers, without mutating capacity. */
export function getEffectiveAttribute(
  attributes: AttributeValues,
  attribute: AttributeKey,
  currentTimeMinutes: WorldTimeMinutes,
  modifiers: readonly AttributePerformanceModifier[] = [],
): number {
  validateAttributeValues(attributes);
  if (!ATTRIBUTE_KEYS.includes(attribute)) throw new Error('Unknown attribute.');
  if (!Number.isSafeInteger(currentTimeMinutes)) throw new Error('Current time must be an integer.');
  const adjustment = modifiers.reduce((total, modifier) => {
    validatePerformanceModifier(modifier);
    const active = modifier.attribute === attribute &&
      modifier.startsAtMinutes <= currentTimeMinutes &&
      (modifier.expiresAtMinutes === undefined || currentTimeMinutes < modifier.expiresAtMinutes);
    return total + (active ? modifier.value : 0);
  }, 0);
  return Math.max(1, Math.min(100, attributes[attribute] + adjustment));
}
