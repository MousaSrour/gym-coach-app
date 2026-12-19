import type { ErrorKey } from './errors';

export interface FieldError {
  key: ErrorKey;
  min?: number;
  max?: number;
}

/** Receives the raw text of a field; returns undefined when it is valid. */
export type Validator = (value: string) => FieldError | undefined;

const MIN_PASSWORD_LENGTH = 8;

const none: Validator = () => undefined;

const required: Validator = (value) => (value.trim() ? undefined : { key: 'errors.required' });

const email: Validator = (value) =>
  required(value) ??
  (/^\S+@\S+\.\S+$/.test(value.trim()) ? undefined : { key: 'errors.invalidEmail' });

const newPassword: Validator = (value) =>
  value.length >= MIN_PASSWORD_LENGTH ? undefined : { key: 'errors.passwordTooShort' };

/** The six digits of an authenticator app, which shows them as "123 456". */
const code: Validator = (value) =>
  required(value) ??
  (/^\d{6}$/.test(value.replace(/\s/g, '')) ? undefined : { key: 'errors.codeFormat' });

/** An empty field is valid; combine with `required` when it must be filled in. */
const number =
  (min: number, max: number): Validator =>
  (value) => {
    if (!value.trim()) return undefined;
    const parsed = Number(value);
    return parsed >= min && parsed <= max ? undefined : { key: 'errors.numberRange', min, max };
  };

const wholeNumber =
  (min: number, max: number): Validator =>
  (value) =>
    number(min, max)(value) || !Number.isInteger(Number(value))
      ? { key: 'errors.wholeNumberRange', min, max }
      : undefined;

/** Runs validators in order and reports the first problem. */
const all =
  (...validators: Validator[]): Validator =>
  (value) => {
    for (const validate of validators) {
      const error = validate(value);
      if (error) return error;
    }
    return undefined;
  };

export const validators = { none, required, email, newPassword, code, number, wholeNumber, all };
