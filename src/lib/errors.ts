import type en from '@/i18n/en.json';

/** Any message in the "errors" section of the translations. */
export type ErrorKey = `errors.${keyof (typeof en)['errors']}`;

interface DbError {
  code: string;
  message: string;
}

const isDbError = (error: unknown): error is DbError =>
  typeof error === 'object' && error !== null && 'code' in error && 'message' in error;

/**
 * True when a row can't be deleted because another row still points to it.
 * Postgres 18 reports this as 23001, older versions as 23503.
 */
export const isStillUsedError = (error: unknown) =>
  isDbError(error) && ['23001', '23503'].includes(error.code);

/** Matches the errors raised by our own database functions, e.g. "target_not_empty". */
export const isRaised = (error: unknown, name: string) =>
  isDbError(error) && error.message === name;

/** Turns an error from a database call into a translation key. */
export function dbErrorKey(error: unknown): ErrorKey {
  // fetch() reports a missing connection as a TypeError.
  return error instanceof TypeError ? 'errors.network' : 'errors.unknown';
}
