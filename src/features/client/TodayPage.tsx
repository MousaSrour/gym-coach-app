import { useTranslation } from 'react-i18next';
import { Message } from '@/components/Message';
import { useProfile } from '@/features/auth/authContext';

/** Placeholder until the client features are built (phase 4). */
export function TodayPage() {
  const { t } = useTranslation();
  const { full_name: name } = useProfile();
  return <Message title={t('client.homeTitle', { name })} body={t('client.homeBody')} />;
}
