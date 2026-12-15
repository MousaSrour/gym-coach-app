import { useTranslation } from 'react-i18next';
import { FullPageMessage } from '@/components/Message';

/** Shown instead of a blank page when the .env file is missing. */
export function SetupNeeded() {
  const { t } = useTranslation();
  return <FullPageMessage title={t('setup.title')} body={t('setup.body')} />;
}
