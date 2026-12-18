import { addDays, weekStart } from './dates';

/** How a client's plan repeats. Mirrors private.plan_week() in the database. */
export interface PlanSchedule {
  /** 1 to 4 weeks that repeat. */
  plan_weeks: number;
  /** A Sunday on which week 1 runs. */
  plan_starts_on: string;
}

export const MAX_PLAN_WEEKS = 4;

const DAY = 24 * 60 * 60 * 1000;
const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);

/** Which week of the plan (1, 2 …) runs on this date. */
export function planWeekOf(schedule: PlanSchedule, date: string): number {
  const weeks = schedule.plan_weeks;
  if (weeks <= 1) return 1;
  const index = Math.trunc(daysBetween(schedule.plan_starts_on, weekStart(date)) / 7);
  return (((index % weeks) + weeks) % weeks) + 1;
}

/** The first date from `from` on when this week and weekday of the plan run. */
export function nextDateOf(
  schedule: PlanSchedule,
  weekNumber: number,
  dayOfWeek: number,
  from: string,
): string {
  for (let week = 0; week <= schedule.plan_weeks; week++) {
    const date = addDays(weekStart(from), week * 7 + dayOfWeek);
    if (date >= from && planWeekOf(schedule, date) === weekNumber) return date;
  }
  return from;
}

/**
 * The coach can open this week and the coming weeks, until every week of the
 * plan has been shown once after today: so each day of the plan can be edited.
 */
export const lastPlanWeek = (schedule: PlanSchedule, today: string) =>
  addDays(weekStart(today), schedule.plan_weeks * 7);
