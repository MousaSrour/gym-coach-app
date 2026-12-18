import { useTranslation } from 'react-i18next';
import { addDays } from '@/lib/dates';
import { WEEKDAYS, weekdayName } from '@/lib/weekdays';
import type { PlanDayWithItems } from './api';

interface DayPickerProps {
  /** The Sunday of the week shown. */
  weekStart: string;
  today: string;
  /** The plan days of the week of the plan that runs then. */
  days: PlanDayWithItems[];
  selected: string;
  onSelect: (date: string) => void;
}

/** "20.12" */
const shortDate = (date: string) => `${Number(date.slice(8))}.${Number(date.slice(5, 7))}`;

/** One week at a glance, with dates and the number of exercises per day. */
export function DayPicker({ weekStart, today, days, selected, onSelect }: DayPickerProps) {
  const { t, i18n } = useTranslation();
  return (
    <div role="group" aria-label={t('plan.week')} className="mb-6 grid grid-cols-7 gap-1 sm:gap-2">
      {WEEKDAYS.map((dayOfWeek) => {
        const date = addDays(weekStart, dayOfWeek);
        const count = days.find((day) => day.day_of_week === dayOfWeek)?.items.length ?? 0;
        const isPast = date < today;
        const name = weekdayName(dayOfWeek, i18n.language);
        const label = [
          `${name} ${shortDate(date)}`,
          t('plan.exerciseCount', { count }),
          isPast ? t('plan.passed') : date === today ? t('nav.today') : '',
        ];
        return (
          <button
            key={date}
            type="button"
            aria-pressed={date === selected}
            aria-current={date === today ? 'date' : undefined}
            aria-label={label.filter(Boolean).join(', ')}
            onClick={() => onSelect(date)}
            className={`flex min-h-18 flex-col items-center justify-center rounded-xl border border-stone-200 text-sm font-medium outline-offset-2 outline-brand-700 focus-visible:outline-2 aria-pressed:border-brand-700 aria-pressed:bg-brand-700 aria-pressed:text-white aria-[current=date]:border-2 aria-[current=date]:border-brand-700 ${isPast ? 'bg-stone-100 text-stone-700' : 'bg-white'}`}
          >
            <span>{weekdayName(dayOfWeek, i18n.language, 'short')}</span>
            <span className="text-xs">{shortDate(date)}</span>
            <span className={count === 0 ? 'opacity-40' : 'text-base font-bold'}>
              {count || '–'}
            </span>
          </button>
        );
      })}
    </div>
  );
}
