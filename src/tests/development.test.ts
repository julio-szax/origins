import { describe, expect, it } from 'vitest';
import {
  ATTRIBUTE_GROUPS,
  createCharacterDevelopment,
  getEffectiveAttribute,
  getGeneralAptitudes,
  getPotentialTier,
  validateCharacterDevelopment,
} from '../systems/character/development';
import type { AttributeValues } from '../types/character';

const attributes: AttributeValues = {
  intelligence: 80,
  memory: 70,
  creativity: 60,
  selfControl: 50,
  empathy: 40,
  strength: 30,
  endurance: 20,
  agility: 10,
  coordination: 90,
  perception: 100,
};

describe('character development generation', () => {
  it('generates reproducible individual profiles from a seed', () => {
    const first = createCharacterDevelopment('same-seed');
    const second = createCharacterDevelopment('same-seed');
    const different = createCharacterDevelopment('different-seed');

    expect(first).toEqual(second);
    expect(first.attributes).not.toEqual(different.attributes);
    expect(first.potential).not.toEqual(different.potential);
  });

  it('keeps generated attributes and potential inside the approved 1–100 range', () => {
    const profile = createCharacterDevelopment(123);
    for (const score of [...Object.values(profile.attributes), ...Object.values(profile.potential)]) {
      expect(score).toBeGreaterThanOrEqual(1);
      expect(score).toBeLessThanOrEqual(100);
    }
  });

  it('preserves explicit initial-condition overrides', () => {
    const profile = createCharacterDevelopment('seed', {
      attributes: { intelligence: 91 },
      potential: { intelligence: 96 },
    });
    expect(profile.attributes.intelligence).toBe(91);
    expect(profile.potential.intelligence).toBe(96);
  });

  it('starts with no fabricated interests or temporary modifiers', () => {
    const profile = createCharacterDevelopment('seed');
    expect(profile.interests).toEqual([]);
    expect(profile.performanceModifiers).toEqual([]);
  });
});

describe('general aptitudes', () => {
  it('derives four broad aptitudes from the approved attribute groups', () => {
    expect(ATTRIBUTE_GROUPS).toEqual({
      intellect: ['intelligence', 'memory', 'creativity'],
      psyche: ['selfControl', 'empathy'],
      physical: ['strength', 'endurance'],
      motor: ['agility', 'coordination', 'perception'],
    });
    expect(getGeneralAptitudes(attributes)).toEqual({
      intellect: 70,
      psyche: 45,
      physical: 25,
      motor: 67,
    });
  });
});

describe('potential presentation', () => {
  it('maps internal potential values to three presentation tiers', () => {
    expect(getPotentialTier(1)).toBe('low');
    expect(getPotentialTier(33)).toBe('low');
    expect(getPotentialTier(34)).toBe('moderate');
    expect(getPotentialTier(66)).toBe('moderate');
    expect(getPotentialTier(67)).toBe('high');
    expect(getPotentialTier(100)).toBe('high');
  });

  it('rejects potential outside the internal scale', () => {
    expect(() => getPotentialTier(0)).toThrow();
    expect(() => getPotentialTier(101)).toThrow();
  });
});

describe('temporary performance modifiers', () => {
  it('changes effective performance without mutating permanent capacity', () => {
    const modifiers = [{
      id: 'fatigue-1',
      attribute: 'strength' as const,
      value: -15,
      reason: 'Fatigue',
      startsAtMinutes: 10,
      expiresAtMinutes: 30,
    }];
    expect(getEffectiveAttribute(attributes, 'strength', 9, modifiers)).toBe(30);
    expect(getEffectiveAttribute(attributes, 'strength', 10, modifiers)).toBe(15);
    expect(getEffectiveAttribute(attributes, 'strength', 30, modifiers)).toBe(30);
    expect(attributes.strength).toBe(30);
  });

  it('clamps effective performance to the 1–100 range', () => {
    const modifiers = [{
      id: 'boost-1',
      attribute: 'intelligence' as const,
      value: 50,
      reason: 'Contextual support',
      startsAtMinutes: 0,
    }];
    expect(getEffectiveAttribute(attributes, 'intelligence', 0, modifiers)).toBe(100);
  });
});

describe('development validation', () => {
  it('rejects values outside the attribute and potential scale', () => {
    const profile = createCharacterDevelopment('seed');
    expect(() => validateCharacterDevelopment({
      ...profile,
      attributes: { ...profile.attributes, strength: 0 },
    })).toThrow(/between 1 and 100/i);
  });

  it('rejects duplicate interest and modifier identifiers', () => {
    const interest = { id: 'music', label: 'Music', value: 70 };
    expect(() => validateCharacterDevelopment({
      ...createCharacterDevelopment('seed'),
      interests: [interest, interest],
    })).toThrow(/interest ids must be unique/i);

    const modifier = {
      id: 'fatigue',
      attribute: 'strength',
      value: -10,
      reason: 'Fatigue',
      startsAtMinutes: 0,
    };
    expect(() => validateCharacterDevelopment({
      ...createCharacterDevelopment('seed'),
      performanceModifiers: [modifier, modifier],
    })).toThrow(/performance modifier ids must be unique/i);
  });

  it('rejects an expiration that is not after the modifier start', () => {
    expect(() => validateCharacterDevelopment({
      ...createCharacterDevelopment('seed'),
      performanceModifiers: [{
        id: 'invalid',
        attribute: 'strength',
        value: -10,
        reason: 'Fatigue',
        startsAtMinutes: 20,
        expiresAtMinutes: 20,
      }],
    })).toThrow(/expiration must be after/i);
  });
});
