import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/PageHeader';
import { useProfile } from '@/features/auth/authContext';
import { formatDate } from '@/lib/dates';
import { useToday } from '@/lib/useToday';
import { DayWorkout } from './DayWorkout';

export function TodayPage() {
  const { t, i18n } = useTranslation();
  const { full_name: name } = useProfile();
  const today = useToday();
  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-stone-600">{t('client.greeting', { name })}</p>
      <PageHeader title={formatDate(today, i18n.language, { weekday: true })} />
      <DayWorkout key={today} date={today} />
    </div>
  );
}
