import { isAuthError, isAuthRetryableFetchError } from '@supabase/supabase-js';
import type { ErrorKey } from '@/lib/errors';
import { RobotCheckError } from '@/lib/turnstile';

const KEY_BY_CODE = {
  invalid_credentials: 'errors.invalidCredentials',
  email_not_confirmed: 'errors.emailNotConfirmed',
  user_already_exists: 'errors.emailTaken',
  email_exists: 'errors.emailTaken',
  email_address_invalid: 'errors.invalidEmail',
  weak_password: 'errors.weakPassword',
  same_password: 'errors.samePassword',
  mfa_verification_failed: 'errors.wrongCode',
  mfa_challenge_expired: 'errors.wrongCode',
  captcha_failed: 'errors.robotCheck',
  over_request_rate_limit: 'errors.rateLimited',
  over_email_send_rate_limit: 'errors.rateLimited',
} as const satisfies Record<string, ErrorKey>;

const isKnownCode = (code: string | undefined): code is keyof typeof KEY_BY_CODE =>
  code !== undefined && Object.hasOwn(KEY_BY_CODE, code);

/** Turns any error from the auth API into a translation key. */
export function authErrorKey(error: unknown, action: 'signup' | 'other' = 'other'): ErrorKey {
  if (error instanceof RobotCheckError) return 'errors.robotCheck';
  if (!isAuthError(error)) return 'errors.unknown';
  if (isKnownCode(error.code)) return KEY_BY_CODE[error.code];
  // What Supabase reports when our signup trigger rejects the invite.
  if (error.code === 'unexpected_failure' && action === 'signup') return 'errors.inviteUsed';
  return isAuthRetryableFetchError(error) ? 'errors.network' : 'errors.unknown';
}
