import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { SelectField } from '@/components/TextField';
import { dbErrorKey } from '@/lib/errors';
import { MAX_PLAN_WEEKS, planWeekOf, type PlanSchedule } from '@/lib/planWeeks';
import { useSetPlanWeeks, type PlanDayWithItems } from './api';

interface PlanWeeksDialogProps {
  clientId: string;
  schedule: PlanSchedule;
  today: string;
  days: PlanDayWithItems[];
  onClose: () => void;
}

const numbers = (count: number) => Array.from({ length: count }, (_, index) => index + 1);

/** How many weeks the plan has, and which of them runs this week. */
export function PlanWeeksDialog({
  clientId,
  schedule,
  today,
  days,
  onClose,
}: PlanWeeksDialogProps) {
  const { t } = useTranslation();
  const setWeeks = useSetPlanWeeks(clientId);
  const [weeks, setWeekCount] = useState(schedule.plan_weeks);
  const [currentWeek, setCurrentWeek] = useState(planWeekOf(schedule, today));

  const lost = days.filter((day) => day.week_number > weeks && day.items.length > 0);
  const lostWeeks = [...new Set(lost.map((day) => day.week_number))].sort();

  return (
    <Dialog title={t('plan.lengthTitle')} onClose={onClose}>
      <div className="space-y-5">
        <p className="text-stone-600">{t('plan.lengthBody')}</p>
        <SelectField
          label={t('plan.weeksLabel')}
          value={weeks}
          onChange={(event) => {
            const count = Number(event.target.value);
            setWeekCount(count);
            setCurrentWeek((week) => Math.min(week, count));
            setWeeks.reset();
          }}
        >
          {numbers(MAX_PLAN_WEEKS).map((count) => (
            <option key={count} value={count}>
              {t('plan.weeks', { count })}
            </option>
          ))}
        </SelectField>
        {weeks > 1 && (
          <SelectField
            label={t('plan.currentWeekLabel')}
            hint={t('plan.currentWeekHint')}
            value={currentWeek}
            onChange={(event) => setCurrentWeek(Number(event.target.value))}
          >
            {numbers(weeks).map((week) => (
              <option key={week} value={week}>
                {t('plan.weekNumber', { week })}
              </option>
            ))}
          </SelectField>
        )}
        {lostWeeks.length > 0 && (
          <Alert>{t('plan.weeksRemoved', { weeks: lostWeeks.join(', ') })}</Alert>
        )}
        {setWeeks.error && <Alert>{t(dbErrorKey(setWeeks.error))}</Alert>}
        <Button
          variant={lostWeeks.length > 0 ? 'danger' : 'primary'}
          className="w-full"
          isLoading={setWeeks.isPending}
          onClick={() =>
            setWeeks.mutate(
              { weeks, currentWeek: weeks > 1 ? currentWeek : 1 },
              { onSuccess: onClose },
            )
          }
        >
          {t('common.save')}
        </Button>
      </div>
    </Dialog>
  );
}
