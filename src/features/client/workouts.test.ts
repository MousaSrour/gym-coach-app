import { expect, it } from 'vitest';
import type { SetLog } from '@/features/logs/api';
import type { PlanItem } from '@/features/plans/api';
import { isLoggable, isVisible, progressOf, visibleRange } from './workouts';

const TODAY = '2026-12-15';

it.each([
  ['2026-12-15', true],
  ['2026-12-08', true],
  ['2026-12-07', false],
  ['2026-12-16', false],
])('can log on %s: %s', (date, expected) => {
  expect(isLoggable(date, TODAY)).toBe(expected);
});

it.each(['2026-12-13', '2026-12-15', '2026-12-19'])(
  'on %s, every date that can be logged, and next week, is visible',
  (today) => {
    expect(visibleRange(today)).toEqual({ from: '2026-12-06', to: '2026-12-26' });
    expect(isVisible('2026-12-06', today)).toBe(true);
    expect(isVisible('2026-12-26', today)).toBe(true);
    expect(isVisible('2026-12-27', today)).toBe(false);
  },
);

it('counts only sets that are still planned, on that date', () => {
  const item = { id: 'a', sets: 2 } as PlanItem;
  const log = (set_number: number, performed_on = TODAY) =>
    ({ plan_exercise_id: 'a', set_number, performed_on }) as SetLog;
  const logs = [log(1), log(3), log(2, '2026-12-08')];
  expect(progressOf(logs, [item], TODAY)).toEqual({ done: 1, total: 2 });
});
