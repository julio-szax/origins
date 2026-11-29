import { describe, expect, it } from 'vitest';
import { getDateTimeFromMinutes, getDeviceLocalCalendarOriginIso, getMinutesFromDateTime } from '../systems/time/calendar';

describe('calendar conversion', () => {
  const origin = '2026-01-01T00:00:00.000Z';

  it('captures the device local date and time as the immutable world calendar origin', () => {
    const localDate = new Date(2026, 10, 29, 15, 42, 37);
    expect(getDateTimeFromMinutes(0, getDeviceLocalCalendarOriginIso(localDate))).toEqual({
      year: 2026, month: 11, day: 29, hour: 15, minute: 42,
    });
  });

  it('converts the world minute counter to a UTC calendar date', () => {
    expect(getDateTimeFromMinutes(1500, origin)).toEqual({
      year: 2026, month: 1, day: 2, hour: 1, minute: 0,
    });
  });

  it('converts a UTC date back to world minutes', () => {
    expect(getMinutesFromDateTime({ year: 2026, month: 1, day: 2, hour: 1, minute: 0 }, origin)).toBe(1500);
  });

  it('supports years before 100 without Date constructor rollover', () => {
    const ancientOrigin = '0001-01-01T00:00:00.000Z';
    expect(getMinutesFromDateTime({ year: 1, month: 1, day: 2, hour: 0, minute: 0 }, ancientOrigin)).toBe(1440);
  });

  it('rejects invalid origins and date values', () => {
    expect(() => getDateTimeFromMinutes(0, 'not-a-date')).toThrow();
    expect(() => getMinutesFromDateTime({ year: 2026, month: 13, day: 1, hour: 0, minute: 0 }, origin)).toThrow();
    expect(() => getMinutesFromDateTime({ year: 0, month: 1, day: 1, hour: 0, minute: 0 }, origin)).toThrow();
  });
});
