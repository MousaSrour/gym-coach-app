import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { CONTACT_EMAIL } from '@/lib/contact';
import en from './en.json';
import he from './he.json';
import { DEFAULT_LANGUAGE, isLanguage, LANGUAGES, type Language } from './languages';

const STORAGE_KEY = 'language';

/** The language picked on this device, or null if none was picked yet. */
export function storedLanguage(): Language | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return isLanguage(value) ? value : null;
  } catch {
    return null; // Storage can be blocked in private browsing.
  }
}

export function changeLanguage(language: Language): void {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // The choice still applies until the page is closed.
  }
  void i18n.changeLanguage(language);
}

/** Keeps <html lang dir> in sync, so Tailwind's logical classes mirror the layout. */
function applyDirection(language: string): void {
  const active = isLanguage(language) ? language : DEFAULT_LANGUAGE;
  document.documentElement.lang = active;
  document.documentElement.dir = LANGUAGES[active].dir;
}

i18n.on('languageChanged', applyDirection);

void i18n.use(initReactI18next).init({
  resources: { he: { translation: he }, en: { translation: en } },
  lng: storedLanguage() ?? DEFAULT_LANGUAGE,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false, // React already escapes.
    defaultVariables: { contactEmail: CONTACT_EMAIL },
  },
});

export default i18n;
