import type { Character } from '../../types/character';
import type { InterruptionSignal } from '../../types/time';
import type { SimulationSystem } from '../../types/world';
import { getAgeAtTime, getLifeStage } from './character';

const LIFE_STAGE_MILESTONES = [1, 4, 13, 18, 30, 60, 75];

function findBirthdayMinute(character: Character, originIso: string, ageYears: number, low: number, high: number): number {
  let left = low;
  let right = high;
  while (left < right) {
    const middle = Math.floor((left + right) / 2);
    if (getAgeAtTime(character.birthTimeMinutes, middle, originIso).years >= ageYears) {
      right = middle;
    } else {
      left = middle + 1;
    }
  }
  return left;
}

export function createAgingSystem(character: Character, calendarOriginIso: string): SimulationSystem {
  return {
    id: `character-aging:${character.id}`,
    simulate: ({ world, interval }) => {
      if (interval.endTimeMinutes < character.birthTimeMinutes) return { world };
      const ageStartMinute = Math.max(interval.startTimeMinutes, character.birthTimeMinutes);
      const startAge = getAgeAtTime(character.birthTimeMinutes, ageStartMinute, calendarOriginIso);
      const endAge = getAgeAtTime(character.birthTimeMinutes, interval.endTimeMinutes, calendarOriginIso);
      if (endAge.years <= startAge.years) return { world };

      const signals: InterruptionSignal[] = [];
      for (let age = startAge.years + 1; age <= endAge.years; age += 1) {
        const birthdayMinute = findBirthdayMinute(
          character, calendarOriginIso, age, ageStartMinute, interval.endTimeMinutes,
        );
        signals.push({
          severity: 'routine',
          message: `${character.name} fez ${age} ${age === 1 ? 'ano' : 'anos'}.`,
          source: `character-aging:${character.id}`,
          atTimeMinutes: birthdayMinute,
        });
        if (LIFE_STAGE_MILESTONES.includes(age)) {
          signals.push({
            severity: 'important',
            message: `${character.name} entrou em uma nova fase da vida (${getLifeStage(age)}).`,
            source: `character-aging:${character.id}`,
            atTimeMinutes: birthdayMinute,
          });
        }
      }
      return { world, signals };
    },
  };
}
