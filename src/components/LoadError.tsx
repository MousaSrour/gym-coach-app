import { useTranslation } from 'react-i18next';
import { dbErrorKey } from '@/lib/errors';
import { Button } from './Button';
import { Message } from './Message';

/** Shown when a screen's data could not be loaded. */
export function LoadError({ error, onRetry }: { error: unknown; onRetry: () => unknown }) {
  const { t } = useTranslation();
  return (
    <div role="alert">
      <Message
        title={t('common.loadFailed')}
        body={t(dbErrorKey(error))}
        action={<Button onClick={() => void onRetry()}>{t('common.retry')}</Button>}
      />
    </div>
  );
}
