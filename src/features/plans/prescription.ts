import type { TFunction } from 'i18next';
import type { FieldError } from '@/lib/validation';
import type { PlanExercise } from '@/types/models';

/** What the client has to do for one exercise. */
export type Prescription = Pick<
  PlanExercise,
  'sets' | 'reps_min' | 'reps_max' | 'duration_seconds' | 'weight_kg' | 'rest_seconds' | 'notes'
>;

export type Mode = 'reps' | 'time';

export type PrescriptionField = keyof Prescription;

/** Keeps "8–12" in this order inside right-to-left text (Unicode LTR isolate). */
const isolate = (text: string) => `⁦${text}⁩`;

/** Short labels such as "4 sets", "8–12 reps", "60 kg", "Rest 90 sec". */
export function describePrescription(t: TFunction, plan: Omit<Prescription, 'notes'>): string[] {
  const parts = [t('plan.sets', { count: plan.sets })];
  if (plan.duration_seconds !== null) {
    parts.push(t('plan.seconds', { value: plan.duration_seconds }));
  } else if (plan.reps_max !== null) {
    parts.push(t('plan.repsRange', { range: isolate(`${plan.reps_min}–${plan.reps_max}`) }));
  } else if (plan.reps_min !== null) {
    parts.push(t('plan.reps', { count: plan.reps_min }));
  }
  if (plan.weight_kg !== null) parts.push(t('plan.weight', { value: plan.weight_kg }));
  if (plan.rest_seconds > 0) parts.push(t('plan.rest', { value: plan.rest_seconds }));
  return parts;
}

type FormValues = Record<PrescriptionField, string>;

const toNumber = (value: string) => (value.trim() ? Number(value) : null);

/** Converts validated form text to what is stored. "8 to 8" is saved as plain 8. */
export function parsePrescription(values: FormValues, mode: Mode): Prescription {
  const repsMin = toNumber(values.reps_min);
  const repsMax = toNumber(values.reps_max);
  return {
    sets: Number(values.sets),
    reps_min: mode === 'reps' ? repsMin : null,
    reps_max: mode === 'reps' && repsMax !== repsMin ? repsMax : null,
    duration_seconds: mode === 'time' ? toNumber(values.duration_seconds) : null,
    weight_kg: toNumber(values.weight_kg),
    rest_seconds: Number(values.rest_seconds),
    notes: values.notes.trim(),
  };
}

export function validateRepsRange(values: FormValues): { reps_max?: FieldError } {
  const max = toNumber(values.reps_max);
  return max !== null && max < Number(values.reps_min)
    ? { reps_max: { key: 'errors.repsRange' } }
    : {};
}
