import type {
  Character,
  CharacterAge,
  CharacterCreationInput,
  LifeStage,
  PersonalityTraits,
} from '../../types/character';
import type { WorldTimeMinutes } from '../../types/time';
import { createCharacterDevelopment, inheritCharacterGenetics, validateCharacterDevelopment, validateCharacterGenetics } from './development';

const PERSONALITY_KEYS: (keyof PersonalityTraits)[] = [
  'openness',
  'conscientiousness',
  'extraversion',
  'agreeableness',
  'emotionalStability',
];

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

function generateTrait(random: () => number): number {
  // Average three samples to reduce extreme values while keeping deterministic variation.
  return Math.round(((random() + random() + random()) / 3) * 100);
}

function generatePersonality(seed: string | number): PersonalityTraits {
  const random = createSeededRandom(seed);
  return {
    openness: generateTrait(random),
    conscientiousness: generateTrait(random),
    extraversion: generateTrait(random),
    agreeableness: generateTrait(random),
    emotionalStability: generateTrait(random),
  };
}

function mergePersonality(
  generated: PersonalityTraits,
  overrides: Partial<PersonalityTraits> = {},
): PersonalityTraits {
  return { ...generated, ...overrides };
}

export function validatePersonality(personality: Partial<PersonalityTraits>, requireComplete = true): void {
  for (const key of PERSONALITY_KEYS) {
    const value = personality[key];
    if (value === undefined) {
      if (requireComplete) throw new Error(`Missing personality trait: ${key}.`);
      continue;
    }
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      throw new Error(`Personality trait ${key} must be between 0 and 100.`);
    }
  }
}

export function validateCharacter(character: Character): void {
  if (!character.id.trim()) throw new Error('Character id is required.');
  if (!character.name.trim()) throw new Error('Character name is required.');
  if (!Number.isInteger(character.birthTimeMinutes)) {
    throw new Error('Character birth time must be an integer.');
  }
  if (!['manual', 'random', 'partial'].includes(character.creationMode)) {
    throw new Error('Invalid character creation mode.');
  }
  validatePersonality(character.personality);
  if (character.development !== undefined) validateCharacterDevelopment(character.development);
  if (character.genetics !== undefined) validateCharacterGenetics(character.genetics);
}

export function createCharacter(input: CharacterCreationInput): Character {
  if (!input.id.trim()) throw new Error('Character id is required.');
  if (!input.name.trim()) throw new Error('Character name is required.');
  if (!Number.isInteger(input.birthTimeMinutes)) {
    throw new Error('Character birth time must be an integer.');
  }

  let personality: PersonalityTraits;
  if (input.mode === 'manual') {
    validatePersonality(input.personality ?? {});
    personality = input.personality as PersonalityTraits;
  } else {
    if (input.seed === undefined) throw new Error('A seed is required for generated character creation.');
    const generated = generatePersonality(input.seed);
    if (input.mode === 'random') {
      personality = generated;
    } else if (input.mode === 'partial') {
      validatePersonality(input.personality ?? {}, false);
      personality = mergePersonality(generated, input.personality);
    } else {
      throw new Error('Invalid character creation mode.');
    }
  }

  // Manual mode controls personality entry; every newly created character still
  // receives an individual development profile. Legacy saves remain compatible
  // because validation continues to accept characters without this field.
  const generationSeed = input.seed ?? input.id;
  const genetics = inheritCharacterGenetics(generationSeed, input.geneticParents);
  const development = createCharacterDevelopment(generationSeed, input.development, genetics.attributes);

  const character: Character = {
    id: input.id,
    name: input.name.trim(),
    birthTimeMinutes: input.birthTimeMinutes,
    creationMode: input.mode,
    personality,
    genetics,
    ...(development ? { development } : {}),
  };
  validateCharacter(character);
  return character;
}

function dateFromWorldMinutes(minutes: WorldTimeMinutes, originIso: string): Date {
  if (!Number.isInteger(minutes)) throw new Error('World time must be an integer number of minutes.');
  const originMs = Date.parse(originIso);
  if (!Number.isFinite(originMs)) throw new Error('Invalid calendar origin date.');
  const date = new Date(originMs + minutes * 60_000);
  if (!Number.isFinite(date.getTime())) throw new Error('Calendar date is outside the supported range.');
  return date;
}

function clampedDateInMonth(date: Date, year: number, month: number): Date {
  const lastDayDate = new Date(0);
  lastDayDate.setUTCFullYear(year, month + 1, 0);
  const lastDay = lastDayDate.getUTCDate();
  const result = new Date(date);
  result.setUTCFullYear(year, month, Math.min(date.getUTCDate(), lastDay));
  return result;
}

function addCalendarYears(date: Date, years: number): Date {
  return clampedDateInMonth(date, date.getUTCFullYear() + years, date.getUTCMonth());
}

function addCalendarMonths(date: Date, months: number): Date {
  const absoluteMonth = date.getUTCMonth() + months;
  const year = date.getUTCFullYear() + Math.floor(absoluteMonth / 12);
  const month = ((absoluteMonth % 12) + 12) % 12;
  return clampedDateInMonth(date, year, month);
}

/** Returns the world-relative birth minute for a character starting at an exact age on minute zero. */
export function getBirthTimeMinutesForAge(ageYears: number, originIso: string): WorldTimeMinutes {
  if (!Number.isInteger(ageYears) || ageYears < 0) {
    throw new Error('Starting age must be a non-negative integer.');
  }
  const originDate = dateFromWorldMinutes(0, originIso);
  const birthDate = addCalendarYears(originDate, -ageYears);
  const birthMinutes = (birthDate.getTime() - originDate.getTime()) / 60_000;
  if (!Number.isSafeInteger(birthMinutes) || birthMinutes > 0) {
    if (ageYears === 0 && birthMinutes === 0) return 0;
    throw new Error('Could not calculate a valid character birth date.');
  }
  return birthMinutes;
}

export function getLifeStage(ageYears: number): LifeStage {
  if (!Number.isInteger(ageYears) || ageYears < 0) throw new Error('Age must be a non-negative integer.');
  if (ageYears < 2) return 'newborn';
  if (ageYears < 6) return 'early-childhood';
  if (ageYears < 12) return 'child';
  if (ageYears < 18) return 'adolescent';
  if (ageYears < 30) return 'young-adult';
  if (ageYears < 45) return 'adult';
  if (ageYears < 65) return 'middle-age';
  return 'senior';
}

export function getAgeAtTime(
  birthTimeMinutes: WorldTimeMinutes,
  currentTimeMinutes: WorldTimeMinutes,
  originIso: string,
): CharacterAge {
  if (!Number.isInteger(birthTimeMinutes)) {
    throw new Error('Character birth time must be an integer.');
  }
  if (!Number.isInteger(currentTimeMinutes) || currentTimeMinutes < birthTimeMinutes) {
    throw new Error('Cannot calculate age before the character is born.');
  }

  const birthDate = dateFromWorldMinutes(birthTimeMinutes, originIso);
  const currentDate = dateFromWorldMinutes(currentTimeMinutes, originIso);
  let years = currentDate.getUTCFullYear() - birthDate.getUTCFullYear();
  let yearAnniversary = addCalendarYears(birthDate, years);
  if (currentDate < yearAnniversary) {
    years -= 1;
    yearAnniversary = addCalendarYears(birthDate, years);
  }

  let months = currentDate.getUTCMonth() - yearAnniversary.getUTCMonth();
  if (months < 0) months += 12;
  let monthAnniversary = addCalendarMonths(yearAnniversary, months);
  if (currentDate < monthAnniversary) {
    months -= 1;
    monthAnniversary = addCalendarMonths(yearAnniversary, months);
  }

  const days = Math.floor((currentDate.getTime() - monthAnniversary.getTime()) / 86_400_000);
  const totalDays = Math.floor((currentDate.getTime() - birthDate.getTime()) / 86_400_000);
  return { years, months, days, totalDays, lifeStage: getLifeStage(years) };
}
