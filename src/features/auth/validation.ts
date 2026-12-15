export const MIN_PASSWORD_LENGTH = 8;

export type FieldErrorKey = 'errors.required' | 'errors.invalidEmail' | 'errors.passwordTooShort';
export type Validator = (value: string) => FieldErrorKey | undefined;

const required: Validator = (value) => (value.trim() ? undefined : 'errors.required');

const email: Validator = (value) =>
  required(value) ?? (/^\S+@\S+\.\S+$/.test(value.trim()) ? undefined : 'errors.invalidEmail');

const newPassword: Validator = (value) =>
  value.length >= MIN_PASSWORD_LENGTH ? undefined : 'errors.passwordTooShort';

export const validators = { required, email, newPassword };
