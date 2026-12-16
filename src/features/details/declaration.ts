import { yearsBetween } from '@/lib/dates';

/**
 * Change this whenever the meaning of the declaration changes (`details.declaration`
 * in the translations): every client is then asked to accept the new text. Old
 * texts stay in the Git history, under the version that is saved with them.
 */
export const DECLARATION_VERSION = '2026-12-16';

const POINTS = [
  'truth',
  'responsibility',
  'changes',
  'medical',
  'gym',
  'privacy',
  'rights',
] as const;

/** The law asks for a parent's written consent until the age of 18. */
export const declarationPoints = (birthDate: string, today: string) =>
  yearsBetween(birthDate, today) < 18 ? ([...POINTS, 'minor'] as const) : POINTS;
