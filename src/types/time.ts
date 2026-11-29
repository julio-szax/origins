export type WorldTimeMinutes = number;

export interface CalendarDateTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

export type InterruptionSeverity = 'critical' | 'important' | 'routine';

export interface InterruptionSignal {
  severity: InterruptionSeverity;
  message: string;
  source: string;
  atTimeMinutes?: WorldTimeMinutes;
}

export interface TimeInterval {
  startTimeMinutes: WorldTimeMinutes;
  endTimeMinutes: WorldTimeMinutes;
  durationMinutes: number;
}

export type TimeAdvanceRequest =
  | { type: 'duration'; durationMinutes: number }
  | { type: 'until-time'; targetTimeMinutes: WorldTimeMinutes }
  | { type: 'until-condition'; condition: (world: import('./world').World) => boolean; maxDurationMinutes: number };

export type AdvanceStopReason =
  | 'duration-complete'
  | 'target-time-reached'
  | 'condition-met'
  | 'max-duration-reached'
  | 'interruption';
