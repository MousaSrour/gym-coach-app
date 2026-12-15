import { useTranslation } from 'react-i18next';
import { WEEKDAYS, weekdayName } from '@/lib/weekdays';
import type { PlanDayWithItems } from './api';

interface DayPickerProps {
  days: PlanDayWithItems[];
  selected: number;
  onSelect: (dayOfWeek: number) => void;
}

/** The week at a glance, with the number of exercises per day. */
export function DayPicker({ days, selected, onSelect }: DayPickerProps) {
  const { t, i18n } = useTranslation();
  return (
    <div role="group" aria-label={t('plan.week')} className="mb-6 grid grid-cols-7 gap-1 sm:gap-2">
      {WEEKDAYS.map((dayOfWeek) => {
        const count = days.find((day) => day.day_of_week === dayOfWeek)?.items.length ?? 0;
        const name = weekdayName(dayOfWeek, i18n.language);
        return (
          <button
            key={dayOfWeek}
            type="button"
            aria-pressed={dayOfWeek === selected}
            aria-label={`${name}, ${t('plan.exerciseCount', { count })}`}
            onClick={() => onSelect(dayOfWeek)}
            className="flex min-h-16 flex-col items-center justify-center rounded-xl border border-stone-200 bg-white text-sm font-medium outline-offset-2 outline-brand-700 focus-visible:outline-2 aria-pressed:border-brand-700 aria-pressed:bg-brand-700 aria-pressed:text-white"
          >
            <span>{weekdayName(dayOfWeek, i18n.language, 'short')}</span>
            <span className={count === 0 ? 'opacity-40' : 'text-base font-bold'}>
              {count || '–'}
            </span>
          </button>
        );
      })}
    </div>
  );
}
