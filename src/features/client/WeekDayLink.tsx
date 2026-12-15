import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import type { SetLog } from '@/features/logs/api';
import type { PlanDayWithItems } from '@/features/plans/api';
import { formatDate, weekdayOf } from '@/lib/dates';
import { weekdayName } from '@/lib/weekdays';
import { dayPath, progressOf } from './workouts';

interface WeekDayLinkProps {
  date: string;
  today: string;
  day: PlanDayWithItems | undefined;
  logs: SetLog[];
}

/** One row of the week: the day, what is planned and how much of it is done. */
export function WeekDayLink({ date, today, day, logs }: WeekDayLinkProps) {
  const { t, i18n } = useTranslation();
  const items = day?.items ?? [];
  const { done, total } = progressOf(logs, items, date);
  const isToday = date === today;
  const plan =
    items.length === 0
      ? t('client.restTitle')
      : day?.title || t('plan.exerciseCount', { count: items.length });

  return (
    <Link
      to={dayPath(date, today)}
      aria-current={isToday ? 'date' : undefined}
      className="flex min-h-16 items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-2 outline-offset-2 outline-brand-700 focus-visible:outline-2 aria-[current=date]:border-2 aria-[current=date]:border-brand-700"
    >
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">
          {weekdayName(weekdayOf(date), i18n.language)}
          {isToday && ` · ${t('nav.today')}`}
        </span>
        <span className="block text-sm text-stone-600">
          {formatDate(date, i18n.language)}
          {' · '}
          <bdi>{plan}</bdi>
        </span>
      </span>
      {done > 0 && done < total && (
        <span className="shrink-0 text-sm font-medium text-stone-600">
          {t('client.progressShort', { done, total })}
        </span>
      )}
      {done > 0 && done === total && (
        <span className="shrink-0 text-brand-700">
          <Icon name="check" />
          <span className="sr-only">{t('client.allDone')}</span>
        </span>
      )}
      <Icon name="forward" />
    </Link>
  );
}
