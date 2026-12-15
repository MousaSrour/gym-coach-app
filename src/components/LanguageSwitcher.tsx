import { useTranslation } from 'react-i18next';
import { changeLanguage } from '@/i18n';
import { isLanguage, LANGUAGES, type Language } from '@/i18n/languages';

/** `onChange` lets signed-in screens also save the choice to the profile. */
export function LanguageSwitcher({ onChange }: { onChange?: (language: Language) => void }) {
  const { t, i18n } = useTranslation();
  return (
    <select
      aria-label={t('common.language')}
      value={i18n.language}
      onChange={(event) => {
        const { value } = event.target;
        if (!isLanguage(value)) return;
        changeLanguage(value);
        onChange?.(value);
      }}
      className="min-h-11 rounded-lg border border-stone-300 bg-white px-2 text-stone-900 outline-brand-700 focus-visible:outline-2"
    >
      {Object.entries(LANGUAGES).map(([code, { label }]) => (
        <option key={code} value={code} lang={code}>
          {label}
        </option>
      ))}
    </select>
  );
}
