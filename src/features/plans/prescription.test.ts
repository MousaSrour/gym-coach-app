import { describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import { describePrescription, parsePrescription, validateRepsRange } from './prescription';

const base = {
  sets: 4,
  reps_min: 8,
  reps_max: null,
  duration_seconds: null,
  weight_kg: 60,
  rest_seconds: 90,
};

describe('describePrescription', () => {
  const describeIn = (language: string, plan: Parameters<typeof describePrescription>[1]) =>
    describePrescription(i18n.getFixedT(language), plan).map((part) => part.replace(/[⁦⁩]/g, ''));

  it('describes reps, ranges and timed sets', () => {
    expect(describeIn('en', base)).toEqual(['4 sets', '8 reps', '60 kg', 'Rest 90 sec']);
    expect(describeIn('en', { ...base, reps_max: 12 })[1]).toBe('8–12 reps');
    expect(
      describeIn('en', { ...base, sets: 1, reps_min: null, duration_seconds: 45, weight_kg: null }),
    ).toEqual(['1 set', '45 sec', 'Rest 90 sec']);
  });

  it('uses Hebrew plurals and leaves out a rest of zero', () => {
    expect(describeIn('he', { ...base, sets: 1, weight_kg: 2.5, rest_seconds: 0 })).toEqual([
      'סט אחד',
      '8 חזרות',
      '2.5 ק״ג',
    ]);
    expect(describeIn('he', { ...base, sets: 2 })[0]).toBe('2 סטים');
  });
});

describe('parsePrescription', () => {
  const values = {
    sets: '4',
    reps_min: '8',
    reps_max: '12',
    duration_seconds: '45',
    weight_kg: '62.5',
    rest_seconds: '0',
    notes: ' slow ',
  };

  it('keeps only the fields of the chosen mode', () => {
    expect(parsePrescription(values, 'reps')).toEqual({
      sets: 4,
      reps_min: 8,
      reps_max: 12,
      duration_seconds: null,
      weight_kg: 62.5,
      rest_seconds: 0,
      notes: 'slow',
    });
    expect(parsePrescription(values, 'time')).toMatchObject({
      reps_min: null,
      reps_max: null,
      duration_seconds: 45,
    });
  });

  it('treats an empty weight as body weight and "8 to 8" as 8', () => {
    expect(parsePrescription({ ...values, weight_kg: '', reps_max: '8' }, 'reps')).toMatchObject({
      weight_kg: null,
      reps_min: 8,
      reps_max: null,
    });
  });

  it('rejects a reversed range only', () => {
    expect(validateRepsRange({ ...values, reps_max: '6' })).toHaveProperty('reps_max');
    expect(validateRepsRange(values)).toEqual({});
    expect(validateRepsRange({ ...values, reps_max: '' })).toEqual({});
  });
});
