import { describe, expect, it } from 'vitest';
import { nextDateOf, planWeekOf } from './planWeeks';

// 13 December 2026 is a Sunday.
const three = { plan_weeks: 3, plan_starts_on: '2026-12-13' };

describe('planWeekOf', () => {
  it('is always week 1 for a one-week plan', () => {
    const one = { plan_weeks: 1, plan_starts_on: '2026-12-13' };
    expect(planWeekOf(one, '2026-12-18')).toBe(1);
    expect(planWeekOf(one, '2025-01-01')).toBe(1);
  });

  it('counts weeks from Sunday to Saturday and repeats', () => {
    expect(planWeekOf(three, '2026-12-13')).toBe(1);
    expect(planWeekOf(three, '2026-12-19')).toBe(1);
    expect(planWeekOf(three, '2026-12-20')).toBe(2);
    expect(planWeekOf(three, '2026-12-27')).toBe(3);
    expect(planWeekOf(three, '2027-01-03')).toBe(1);
  });

  it('also repeats backwards, before the start', () => {
    expect(planWeekOf(three, '2026-12-12')).toBe(3);
    expect(planWeekOf(three, '2026-12-06')).toBe(3);
    expect(planWeekOf(three, '2026-11-29')).toBe(2);
  });
});

describe('nextDateOf', () => {
  it('finds the coming date of a week and weekday', () => {
    expect(nextDateOf(three, 1, 5, '2026-12-18')).toBe('2026-12-18');
    expect(nextDateOf(three, 1, 0, '2026-12-18')).toBe('2027-01-03');
    expect(nextDateOf(three, 2, 3, '2026-12-18')).toBe('2026-12-23');
  });
});
