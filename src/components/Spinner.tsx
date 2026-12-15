import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';
import { Message } from './Message';

const SLOW_AFTER_MS = 8_000;

export function Spinner() {
  const { t } = useTranslation();
  return (
    <div role="status" className="flex justify-center p-8">
      <span className="size-8 animate-spin rounded-full border-4 border-stone-200 border-t-brand-700 motion-reduce:animate-none" />
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  );
}

/**
 * Shown while the app starts. Without a connection, restoring the session can
 * take a long time, so it explains the wait and offers a reload.
 */
export function StartupSpinner() {
  const { t } = useTranslation();
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div>
      <Spinner />
      {isSlow && (
        <div role="alert">
          <Message
            title={t('common.slowTitle')}
            body={t('common.checkConnection')}
            action={<Button onClick={() => window.location.reload()}>{t('common.retry')}</Button>}
          />
        </div>
      )}
    </div>
  );
}

export function FullPageSpinner() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <StartupSpinner />
    </div>
  );
}
