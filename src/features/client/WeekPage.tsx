import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { LoadError } from '@/components/LoadError';
import { PageHeader } from '@/components/PageHeader';
import { Spinner } from '@/components/Spinner';
import { addDays, weekStart } from '@/lib/dates';
import { WEEKDAYS } from '@/lib/weekdays';
import { useWorkouts } from './useWorkouts';
import { WeekDayLink } from './WeekDayLink';
import { planDayOn } from './workouts';

const WEEKS = [
  { isPrevious: true, label: 'client.lastWeek', to: '/week?show=last' },
  { isPrevious: false, label: 'client.thisWeek', to: '/week' },
] as const;

export function WeekPage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const showPrevious = params.get('show') === 'last';
  const { data, error, retry, today } = useWorkouts();
  const start = addDays(weekStart(today), showPrevious ? -7 : 0);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={t('nav.week')} />
      <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-stone-200 p-1">
        {WEEKS.map(({ isPrevious, label, to }) => (
          <Link
            key={to}
            to={to}
            replace
            aria-current={isPrevious === showPrevious ? 'true' : undefined}
            className="grid min-h-11 place-items-center rounded-lg font-medium text-stone-700 outline-brand-700 focus-visible:outline-2 aria-[current=true]:bg-white aria-[current=true]:text-brand-800"
          >
            {t(label)}
          </Link>
        ))}
      </div>
      {data ? (
        <ul className="space-y-2">
          {WEEKDAYS.map((weekday) => {
            const date = addDays(start, weekday);
            return (
              <li key={date}>
                <WeekDayLink
                  date={date}
                  today={today}
                  day={planDayOn(data.days, date)}
                  logs={data.logs}
                />
              </li>
            );
          })}
        </ul>
      ) : error ? (
        <LoadError error={error} onRetry={retry} />
      ) : (
        <Spinner />
      )}
    </div>
  );
}
