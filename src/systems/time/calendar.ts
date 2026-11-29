import type { CalendarDateTime, WorldTimeMinutes } from '../../types/time';

export function getDeviceLocalCalendarOriginIso(now: Date = new Date()): string {
  if (!Number.isFinite(now.getTime())) throw new Error('Invalid device date.');
  // Encode local wall-clock fields as a UTC calendar coordinate. Game days remain fixed
  // 24-hour days and do not shift if the device timezone or daylight-saving rules change.
  const origin = new Date(0);
  origin.setUTCFullYear(now.getFullYear(), now.getMonth(), now.getDate());
  origin.setUTCHours(now.getHours(), now.getMinutes(), 0, 0);
  return origin.toISOString();
}

function parseOrigin(originIso: string): number {
  const originMs = Date.parse(originIso);
  if (!Number.isFinite(originMs)) throw new Error('Invalid calendar origin date.');
  return originMs;
}

export function getDateTimeFromMinutes(minutes: WorldTimeMinutes, originIso: string): CalendarDateTime {
  if (!Number.isInteger(minutes)) throw new Error('World time must be an integer number of minutes.');
  const date = new Date(parseOrigin(originIso) + minutes * 60_000);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    hour: date.getUTCHours(),
    minute: date.getUTCMinutes(),
  };
}

export function getMinutesFromDateTime(dateTime: CalendarDateTime, originIso: string): WorldTimeMinutes {
  const { year, month, day, hour, minute } = dateTime;
  if (![year, month, day, hour, minute].every(Number.isInteger) || year < 1) {
    throw new Error('Calendar values must be integers.');
  }
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    throw new Error('Invalid calendar date or time.');
  }
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(hour, minute, 0, 0);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() + 1 !== month || date.getUTCDate() !== day) {
    throw new Error('Invalid calendar date.');
  }
  const difference = date.getTime() - parseOrigin(originIso);
  const minutes = difference / 60_000;
  if (!Number.isInteger(minutes)) throw new Error('Date must align to whole world minutes.');
  return minutes;
}
