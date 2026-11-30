import { describe, expect, it } from 'vitest';
import {
  createCharacter,
  getAgeAtTime,
  getBirthTimeMinutesForAge,
  getLifeStage,
  validateCharacter,
} from '../systems/character/character';
import { createAgingSystem } from '../systems/character/agingSystem';
import { ATTRIBUTE_KEYS } from '../systems/character/development';
import type { Character } from '../types/character';
import type { World } from '../types/world';

const origin = '2026-01-01T00:00:00.000Z';
const personality = {
  openness: 50,
  conscientiousness: 50,
  extraversion: 50,
  agreeableness: 50,
  emotionalStability: 50,
};

const character: Character = {
  id: 'character-1',
  name: 'Alex',
  birthTimeMinutes: 0,
  creationMode: 'manual',
  personality,
};

const world: World = {
  id: 'world-1',
  currentTimeMinutes: 0,
  settings: { interruptionSensitivity: 'critical-and-important', difficultyPreset: 'normal' },
};

describe('life-stage starting age', () => {
  it('calculates a birth minute that produces the exact selected starting age', () => {
    for (const age of [0, 2, 6, 12, 18, 30, 45, 65]) {
      const birthMinute = getBirthTimeMinutesForAge(age, origin);
      expect(getAgeAtTime(birthMinute, 0, origin).years).toBe(age);
    }
  });

  it('uses calendar years and clamps leap-day birthdays safely', () => {
    const leapDayOrigin = '2024-02-29T12:30:00.000Z';
    const birthMinute = getBirthTimeMinutesForAge(1, leapDayOrigin);
    expect(getAgeAtTime(birthMinute, 0, leapDayOrigin).years).toBe(1);
  });

  it('rejects invalid starting ages', () => {
    expect(() => getBirthTimeMinutesForAge(-1, origin)).toThrow();
    expect(() => getBirthTimeMinutesForAge(1.5, origin)).toThrow();
  });
});

describe('character creation and validation', () => {
  it('creates deterministic personalities from the same seed', () => {
    const first = createCharacter({ id: 'a', name: 'A', birthTimeMinutes: 0, mode: 'random', seed: 'same-seed' });
    const second = createCharacter({ id: 'b', name: 'B', birthTimeMinutes: 0, mode: 'random', seed: 'same-seed' });
    expect(first.personality).toEqual(second.personality);
    expect(first.development).toEqual(second.development);
    expect(first.development).toBeDefined();
    expect(first.genetics).toBeDefined();
    expect(first.development?.potential).toEqual(first.genetics?.attributes);
  });


  it('inherits genetic profiles from supplied parents during character creation', () => {
    const parentAttributes = Object.fromEntries(
      ATTRIBUTE_KEYS.map((key) => [key, 70]),
    ) as NonNullable<Character['genetics']>['attributes'];
    const child = createCharacter({
      id: 'child',
      name: 'Child',
      birthTimeMinutes: 0,
      mode: 'random',
      seed: 'child-seed',
      geneticParents: {
        mother: { id: 'mother', genetics: { attributes: parentAttributes } },
        father: { id: 'father', genetics: { attributes: parentAttributes } },
      },
    });
    expect(child.genetics?.parentSources).toEqual({ mother: 'existing', father: 'existing' });
    expect(child.development?.potential).toEqual(child.genetics?.attributes);
  });

  it('generates reproducible development and genetic profiles for manually created characters without requiring a seed', () => {
    const first = createCharacter({ id: 'manual-id', name: 'Manual', birthTimeMinutes: 0, mode: 'manual', personality });
    const second = createCharacter({ id: 'manual-id', name: 'Manual', birthTimeMinutes: 0, mode: 'manual', personality });
    expect(first.genetics).toEqual(second.genetics);
    expect(first.development).toBeDefined();
    expect(first.development).toEqual(second.development);
    expect(first.development?.potential).toEqual(first.genetics?.attributes);
  });

  it('requires a seed for random or partial creation', () => {
    expect(() => createCharacter({ id: 'a', name: 'A', birthTimeMinutes: 0, mode: 'random' })).toThrow();
    expect(() => createCharacter({ id: 'a', name: 'A', birthTimeMinutes: 0, mode: 'partial' })).toThrow();
  });

  it('generates bounded personality values', () => {
    const result = createCharacter({ id: 'a', name: 'A', birthTimeMinutes: 0, mode: 'random', seed: 123 });
    for (const value of Object.values(result.personality)) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    }
    expect(result.development).toBeDefined();
    for (const value of Object.values(result.development!.attributes)) {
      expect(value).toBeGreaterThanOrEqual(1);
      expect(value).toBeLessThanOrEqual(100);
    }
  });

  it('preserves provided traits and generates only missing traits in partial mode', () => {
    const result = createCharacter({
      id: 'a', name: 'A', birthTimeMinutes: 0, mode: 'partial', seed: 123,
      personality: { openness: 87 },
    });
    expect(result.personality.openness).toBe(87);
    expect(Object.keys(result.personality)).toHaveLength(5);
  });

  it('requires all personality traits for manual creation', () => {
    expect(() => createCharacter({
      id: 'a', name: 'A', birthTimeMinutes: 0, mode: 'manual',
      personality: { openness: 60 },
    })).toThrow();
  });

  it('rejects invalid character data and out-of-range traits', () => {
    expect(() => validateCharacter({ ...character, name: '  ' })).toThrow();
    expect(() => validateCharacter({ ...character, birthTimeMinutes: 1.5 })).toThrow();
    expect(() => validateCharacter({ ...character, personality: { ...personality, openness: 101 } })).toThrow();
    expect(() => validateCharacter({
      ...character,
      development: {
        attributes: { intelligence: 50 },
        potential: {},
        interests: [],
        performanceModifiers: [],
      } as never,
    })).toThrow(/attributes/i);
  });

  it('allows a character to have been born before the world calendar starts', () => {
    const result = createCharacter({ id: 'older', name: 'Older', birthTimeMinutes: -525600, mode: 'manual', personality });
    expect(result.birthTimeMinutes).toBe(-525600);
    expect(getAgeAtTime(result.birthTimeMinutes, 0, origin).years).toBe(1);
  });
});

describe('age and life-stage calculation', () => {
  it('calculates age without storing a mutable age field', () => {
    expect(getAgeAtTime(0, 525600, origin)).toMatchObject({ years: 1, months: 0 });
    expect(getAgeAtTime(-525600, 0, origin)).toMatchObject({ years: 1, months: 0 });
  });

  it('does not count a birthday until the calendar anniversary is reached', () => {
    const born = '2020-06-15T10:30:00.000Z';
    expect(getAgeAtTime(0, 525599, born).years).toBe(0);
  });

  it('handles leap-day birthdays using the last day of February in non-leap years', () => {
    const leapOrigin = '2020-02-29T12:00:00.000Z';
    expect(getAgeAtTime(0, 525600, leapOrigin).years).toBe(1);
  });

  it('calculates completed calendar months accurately', () => {
    expect(getAgeAtTime(0, 480960, origin)).toMatchObject({ years: 0, months: 11 });
  });

  it('rejects requests before birth', () => {
    expect(() => getAgeAtTime(60, 0, origin)).toThrow();
  });

  it('maps ages to the expected life stages', () => {
    expect(getLifeStage(0)).toBe('newborn');
    expect(getLifeStage(2)).toBe('early-childhood');
    expect(getLifeStage(6)).toBe('child');
    expect(getLifeStage(12)).toBe('adolescent');
    expect(getLifeStage(18)).toBe('young-adult');
    expect(getLifeStage(30)).toBe('adult');
    expect(getLifeStage(45)).toBe('middle-age');
    expect(getLifeStage(65)).toBe('senior');
    expect(getLifeStage(1)).toBe('newborn');
    expect(getLifeStage(5)).toBe('early-childhood');
    expect(getLifeStage(11)).toBe('child');
    expect(getLifeStage(17)).toBe('adolescent');
    expect(getLifeStage(29)).toBe('young-adult');
    expect(getLifeStage(44)).toBe('adult');
    expect(getLifeStage(64)).toBe('middle-age');
  });
});

describe('aging simulation signals', () => {
  it('reports birthdays as routine signals and life-stage changes as important', () => {
    const system = createAgingSystem(character, origin);
    const result = system.simulate({
      world,
      interval: { startTimeMinutes: 0, endTimeMinutes: 1051200, durationMinutes: 1051200 },
    });
    expect(result.signals?.map((signal) => signal.severity)).toEqual(['routine', 'routine', 'important']);
    expect(result.signals?.[0]?.atTimeMinutes).toBe(525600);
  });

  it('reports multiple birthdays and phase transitions within one long interval', () => {
    const system = createAgingSystem(character, origin);
    const result = system.simulate({
      world,
      interval: { startTimeMinutes: 0, endTimeMinutes: 1461 * 1440, durationMinutes: 1461 * 1440 },
    });
    expect(result.signals?.filter((signal) => signal.severity === 'routine')).toHaveLength(4);
    expect(result.signals?.filter((signal) => signal.severity === 'important')).toHaveLength(1);
  });

  it('ignores intervals that happen before the character is born', () => {
    const futureBornCharacter = { ...character, birthTimeMinutes: 100 };
    const system = createAgingSystem(futureBornCharacter, origin);
    const result = system.simulate({
      world,
      interval: { startTimeMinutes: 0, endTimeMinutes: 50, durationMinutes: 50 },
    });
    expect(result.signals).toBeUndefined();
  });

  it('does not emit a birthday signal before the character reaches the anniversary', () => {
    const system = createAgingSystem(character, origin);
    const result = system.simulate({
      world,
      interval: { startTimeMinutes: 0, endTimeMinutes: 525599, durationMinutes: 525599 },
    });
    expect(result.signals).toBeUndefined();
  });
});
