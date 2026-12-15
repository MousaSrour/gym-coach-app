/**
 * Every language the app offers. To add Arabic: create ar.json, add it to
 * `resources` in ./index.ts, and add `ar: { label: 'العربية', dir: 'rtl' }` here.
 */
export const LANGUAGES = {
  he: { label: 'עברית', dir: 'rtl' },
  en: { label: 'English', dir: 'ltr' },
} as const;

export type Language = keyof typeof LANGUAGES;

export const DEFAULT_LANGUAGE: Language = 'he';

export const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && Object.hasOwn(LANGUAGES, value);
