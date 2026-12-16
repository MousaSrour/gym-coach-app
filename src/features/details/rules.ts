import { isDate, yearsBetween } from '@/lib/dates';
import { validators, type FieldError, type Validator } from '@/lib/validation';
import { todayInIsrael } from '@/lib/weekdays';
import { hasField } from './draft';
import { HEALTH_TOPICS } from './questions';

// What each step accepts. The database applies the same limits.

const MIN_AGE = 18;

const birthDate: Validator = (value) => {
  const age = isDate(value) ? yearsBetween(value, todayInIsrael()) : -1;
  // Under 10 is a typing mistake, such as the current year.
  if (age < 10 || age >= 100) return { key: 'errors.birthDate' };
  return age < MIN_AGE ? { key: 'errors.adultsOnly', min: MIN_AGE } : undefined;
};

/** For questions that are answered by picking something. */
const chosen: Validator = (value) => (value ? undefined : { key: 'errors.chooseOne' });

const consent: Validator = (value) =>
  value === 'yes' ? undefined : { key: 'errors.consentRequired' };

export const aboutFields = {
  birth_date: validators.all(validators.required, birthDate),
  height_cm: validators.all(validators.required, validators.wholeNumber(80, 250)),
  weight_kg: validators.all(validators.required, validators.number(25, 350)),
};

export const trainingFields = {
  goal: chosen,
  experience: chosen,
  days_per_week: chosen,
  place: chosen,
  home_equipment: validators.none,
};

export const declarationFields = {
  declaration: ((value) =>
    value === 'yes' ? undefined : { key: 'errors.declarationRequired' }) satisfies Validator,
};

export const healthFields: Record<string, Validator> = {
  consent,
  ...Object.fromEntries(
    HEALTH_TOPICS.flatMap((topic) => [
      [hasField(topic), chosen],
      [topic, validators.none],
    ]),
  ),
  other_notes: validators.none,
};

/** "Yes" needs a description, or the coach still doesn't know anything. */
export const checkHealth = (values: Record<string, string>): Record<string, FieldError> =>
  Object.fromEntries(
    HEALTH_TOPICS.filter(
      (topic) => values[hasField(topic)] === 'yes' && !values[topic]?.trim(),
    ).map((topic) => [topic, { key: 'errors.required' }]),
  );
