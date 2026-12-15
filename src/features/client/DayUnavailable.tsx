import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { buttonClass } from '@/components/buttonClass';
import { Message } from '@/components/Message';

/** For old links, and for exercises the coach has since removed. */
export function DayUnavailable() {
  const { t } = useTranslation();
  return (
    <Message
      title={t('client.unavailableTitle')}
      body={t('client.unavailableBody')}
      action={
        <Link to="/" className={buttonClass()}>
          {t('client.goToToday')}
        </Link>
      }
    />
  );
}
