import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/Button';
import { buttonClass } from '@/components/buttonClass';
import { FullPageMessage } from '@/components/Message';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <FullPageMessage
      title={t('common.notFoundTitle')}
      body={t('common.notFoundBody')}
      action={
        <Link to="/" className={buttonClass()}>
          {t('common.goHome')}
        </Link>
      }
    />
  );
}

/** Shown when a screen crashes. */
export function CrashPage() {
  const { t } = useTranslation();
  return (
    <FullPageMessage
      title={t('common.somethingWrong')}
      action={<Button onClick={() => window.location.reload()}>{t('common.retry')}</Button>}
    />
  );
}
