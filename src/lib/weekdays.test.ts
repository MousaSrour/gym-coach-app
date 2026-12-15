import { expect, it } from 'vitest';
import { todayInIsrael, weekdayInIsrael, weekdayName } from './weekdays';

it('names the week starting on Sunday', () => {
  expect(weekdayName(0, 'en')).toBe('Sunday');
  expect(weekdayName(6, 'en', 'short')).toBe('Sat');
  expect(weekdayName(0, 'he')).toBe('יום ראשון');
});

it.each([
  // Winter time is UTC+2, summer time is UTC+3.
  ['2026-12-15T21:59:00Z', '2026-12-15', 2],
  ['2026-12-15T22:00:00Z', '2026-12-16', 3],
  ['2026-07-04T20:59:00Z', '2026-07-04', 6],
  ['2026-07-04T21:00:00Z', '2026-07-05', 0],
])('at %s it is %s in Israel', (now, date, weekday) => {
  expect(todayInIsrael(new Date(now))).toBe(date);
  expect(weekdayInIsrael(new Date(now))).toBe(weekday);
});
