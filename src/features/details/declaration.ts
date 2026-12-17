/**
 * Change this whenever the meaning of the declaration changes (`details.declaration`
 * in the translations): every client is then asked to accept the new text. Old
 * texts stay in the Git history, under the version that is saved with them.
 */
export const DECLARATION_VERSION = '2026-12-17';

export const DECLARATION_POINTS = [
  'truth',
  'responsibility',
  'changes',
  'medical',
  'gym',
  'privacy',
  'rights',
] as const;
