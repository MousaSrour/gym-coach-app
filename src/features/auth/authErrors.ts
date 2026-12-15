import { isAuthError, isAuthRetryableFetchError } from '@supabase/supabase-js';

const KEY_BY_CODE = {
  invalid_credentials: 'errors.invalidCredentials',
  email_not_confirmed: 'errors.emailNotConfirmed',
  user_already_exists: 'errors.emailTaken',
  email_exists: 'errors.emailTaken',
  email_address_invalid: 'errors.invalidEmail',
  weak_password: 'errors.weakPassword',
  same_password: 'errors.samePassword',
  over_request_rate_limit: 'errors.rateLimited',
  over_email_send_rate_limit: 'errors.rateLimited',
} as const;

export type AuthErrorKey =
  | (typeof KEY_BY_CODE)[keyof typeof KEY_BY_CODE]
  | 'errors.inviteUsed'
  | 'errors.network'
  | 'errors.unknown';

const isKnownCode = (code: string | undefined): code is keyof typeof KEY_BY_CODE =>
  code !== undefined && Object.hasOwn(KEY_BY_CODE, code);

/** Turns any error from the auth API into a translation key. */
export function authErrorKey(error: unknown, action: 'signup' | 'other' = 'other'): AuthErrorKey {
  if (!isAuthError(error)) return 'errors.unknown';
  if (isKnownCode(error.code)) return KEY_BY_CODE[error.code];
  // What Supabase reports when our signup trigger rejects the invite.
  if (error.code === 'unexpected_failure' && action === 'signup') return 'errors.inviteUsed';
  return isAuthRetryableFetchError(error) ? 'errors.network' : 'errors.unknown';
}
