import type { PlanDayWithItems, PlanItem } from '@/features/plans/api';
import type { DateRange, SetLog } from '@/features/logs/api';
import { addDays, isDate, weekdayOf, weekStart } from '@/lib/dates';

/** How far back a client may still fill in sets. The database enforces the same limit. */
const LOGGABLE_DAYS_BACK = 7;

export const isLoggable = (date: string, today: string) =>
  date <= today && date >= addDays(today, -LOGGABLE_DAYS_BACK);

/** This week and the previous one, which together cover every date that can be logged. */
export function visibleRange(today: string): DateRange {
  const start = weekStart(today);
  return { from: addDays(start, -7), to: addDays(start, 6) };
}

/** The plan repeats every week, so a date only needs its weekday. */
export const planDayOn = (days: PlanDayWithItems[], date: string) =>
  days.find((day) => day.day_of_week === weekdayOf(date));

/** Ignores sets that the coach has since removed from the plan. */
export const logsOf = (logs: SetLog[], item: PlanItem, date: string) =>
  logs.filter(
    (log) =>
      log.plan_exercise_id === item.id && log.performed_on === date && log.set_number <= item.sets,
  );

export function progressOf(logs: SetLog[], items: PlanItem[], date: string) {
  return {
    done: items.reduce((sum, item) => sum + logsOf(logs, item, date).length, 0),
    total: items.reduce((sum, item) => sum + item.sets, 0),
  };
}

export const dayPath = (date: string, today: string) => (date === today ? '/' : `/day/${date}`);

export const weekPath = (date: string, today: string) =>
  date < weekStart(today) ? '/week?show=last' : '/week';

export function isVisible(date: string, today: string): boolean {
  const { from, to } = visibleRange(today);
  return isDate(date) && date >= from && date <= to;
}
