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
  { show: 'last', offset: -7, label: 'client.lastWeek', to: '/week?show=last' },
  { show: null, offset: 0, label: 'client.thisWeek', to: '/week' },
  { show: 'next', offset: 7, label: 'client.nextWeek', to: '/week?show=next' },
] as const;

export function WeekPage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const shown = WEEKS.find(({ show }) => show === params.get('show')) ?? WEEKS[1];
  const { data, error, retry, today } = useWorkouts();
  const start = addDays(weekStart(today), shown.offset);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={t('nav.week')} />
      <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl bg-stone-200 p-1">
        {WEEKS.map(({ label, to }) => (
          <Link
            key={to}
            to={to}
            replace
            aria-current={to === shown.to ? 'true' : undefined}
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
                  day={planDayOn(data.days, data.schedule, date)}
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
