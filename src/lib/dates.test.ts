import { expect, it } from 'vitest';
import { addDays, formatDate, isDate, weekdayOf, weekStart, yearsBetween } from './dates';

it('recognizes real dates only', () => {
  expect(isDate('2026-12-15')).toBe(true);
  expect(isDate('2026-02-30')).toBe(false);
  expect(isDate('2026-12')).toBe(false);
  expect(isDate('tomorrow')).toBe(false);
});

it('moves between days, months and years', () => {
  expect(addDays('2026-12-28', 7)).toBe('2027-01-04');
  expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
});

it('starts the week on Sunday', () => {
  expect(weekdayOf('2026-12-15')).toBe(2);
  expect(weekStart('2026-12-15')).toBe('2026-12-13');
  expect(weekStart('2026-12-13')).toBe('2026-12-13');
  expect(weekStart('2026-12-19')).toBe('2026-12-13');
});

it('counts full years only', () => {
  expect(yearsBetween('1990-12-15', '2026-12-14')).toBe(35);
  expect(yearsBetween('1990-12-15', '2026-12-15')).toBe(36);
});

it('formats dates with or without the weekday', () => {
  expect(formatDate('2026-12-15', 'en')).toBe('December 15');
  expect(formatDate('2026-12-15', 'en', { weekday: true })).toBe('Tuesday, December 15');
  expect(formatDate('2026-12-15', 'en', { year: true })).toBe('December 15, 2026');
});
