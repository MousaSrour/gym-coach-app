import type { TFunction } from 'i18next';
import type { SetResult } from './api';

/** What was really done, such as "10 reps", "60 kg". Empty when only ticked. */
export function describeResult(t: TFunction, result: SetResult): string[] {
  const parts: string[] = [];
  if (result.reps_done !== null) parts.push(t('plan.reps', { count: result.reps_done }));
  if (result.duration_done !== null) parts.push(t('plan.seconds', { value: result.duration_done }));
  if (result.weight_done !== null) parts.push(t('plan.weight', { value: result.weight_done }));
  return parts;
}
