import { useTranslation } from 'react-i18next';

export function Spinner() {
  const { t } = useTranslation();
  return (
    <div role="status" className="flex justify-center p-8">
      <span className="size-8 animate-spin rounded-full border-4 border-stone-200 border-t-brand-700 motion-reduce:animate-none" />
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  );
}

export function FullPageSpinner() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <Spinner />
    </div>
  );
}
