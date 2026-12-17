import { useTranslation } from 'react-i18next';
import { CONTACT_EMAIL } from '@/lib/contact';

export function ContactEmail() {
  const { t } = useTranslation();
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-1.5 text-sm text-stone-600">
      {t('common.contact')}
      <a
        href={`mailto:${CONTACT_EMAIL}`}
        dir="ltr"
        className="inline-flex min-h-11 items-center font-medium text-brand-700 underline"
      >
        {CONTACT_EMAIL}
      </a>
    </p>
  );
}
