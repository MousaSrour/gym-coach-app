import { validators } from '@/lib/validation';

/** What a coach tells the admin about themselves, besides the account itself. */
export const coachFields = {
  phone: validators.required,
  certification: validators.required,
  certification_number: validators.none,
  gym: validators.none,
  city: validators.none,
  bio: validators.none,
};

export type CoachField = keyof typeof coachFields;
