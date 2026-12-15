import { useTranslation } from 'react-i18next';
import { Navigate, useParams } from 'react-router';
import { BackLink } from '@/components/BackLink';
import { PageHeader } from '@/components/PageHeader';
import { formatDate } from '@/lib/dates';
import { useToday } from '@/lib/useToday';
import { DayUnavailable } from './DayUnavailable';
import { DayWorkout } from './DayWorkout';
import { isVisible, weekPath } from './workouts';

/** Any day of this week or the previous one. */
export function DayPage() {
  const { t, i18n } = useTranslation();
  const { date = '' } = useParams();
  const today = useToday();
  if (date === today) return <Navigate to="/" replace />;
  if (!isVisible(date, today)) return <DayUnavailable />;
  return (
    <div className="mx-auto max-w-2xl">
      <BackLink to={weekPath(date, today)}>{t('nav.week')}</BackLink>
      <PageHeader title={formatDate(date, i18n.language, { weekday: true })} />
      <DayWorkout key={date} date={date} />
    </div>
  );
}
