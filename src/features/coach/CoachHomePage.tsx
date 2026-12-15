import { useTranslation } from 'react-i18next';
import { Message } from '@/components/Message';
import { useProfile } from '@/features/auth/authContext';

/** Placeholder until the coach features are built (phase 3). */
export function CoachHomePage() {
  const { t } = useTranslation();
  const { full_name: name } = useProfile();
  return <Message title={t('coach.homeTitle', { name })} body={t('coach.homeBody')} />;
}
