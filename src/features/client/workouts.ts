import type { PlanDayWithItems, PlanItem } from '@/features/plans/api';
import type { DateRange, SetLog } from '@/features/logs/api';
import { addDays, isDate, weekdayOf, weekStart } from '@/lib/dates';
import { planWeekOf, type PlanSchedule } from '@/lib/planWeeks';

/** How far back a client may still fill in sets. The database enforces the same limit. */
const LOGGABLE_DAYS_BACK = 7;

export const isLoggable = (date: string, today: string) =>
  date <= today && date >= addDays(today, -LOGGABLE_DAYS_BACK);

/** Last week, this week and next week. The first two cover every date that can be logged. */
export function visibleRange(today: string): DateRange {
  const start = weekStart(today);
  return { from: addDays(start, -7), to: addDays(start, 13) };
}

/** The day of the plan that runs on a date: the plan's weeks repeat. */
export const planDayOn = (days: PlanDayWithItems[], schedule: PlanSchedule, date: string) => {
  const week = planWeekOf(schedule, date);
  return days.find((day) => day.week_number === week && day.day_of_week === weekdayOf(date));
};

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

export function weekPath(date: string, today: string) {
  if (date < weekStart(today)) return '/week?show=last';
  return date > addDays(weekStart(today), 6) ? '/week?show=next' : '/week';
}

export function isVisible(date: string, today: string): boolean {
  const { from, to } = visibleRange(today);
  return isDate(date) && date >= from && date <= to;
}
