import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { IconButton } from '@/components/IconButton';
import { LoadError } from '@/components/LoadError';
import { Spinner } from '@/components/Spinner';
import { useCoachClient } from '@/features/clients/coachClient';
import { HealthNotice } from '@/features/details/HealthNotice';
import { addDays, formatDate, isDate, weekdayOf, weekStart } from '@/lib/dates';
import { lastPlanWeek, nextDateOf, planWeekOf, type PlanSchedule } from '@/lib/planWeeks';
import { useToday } from '@/lib/useToday';
import { usePlan, usePlanSchedule, type CopyTarget } from './api';
import { DayEditor } from './DayEditor';
import { DayPicker } from './DayPicker';
import { PlanWeeksDialog } from './PlanWeeksDialog';

/** The selected date is kept in the URL, so "back" and reload keep the place. */
function useSelectedDate(schedule: PlanSchedule | undefined, today: string) {
  const [params, setParams] = useSearchParams();
  const requested = params.get('date') ?? '';
  const last = schedule ? addDays(lastPlanWeek(schedule, today), 6) : today;
  const isAllowed = isDate(requested) && requested >= weekStart(today) && requested <= last;
  const select = (date: string) => setParams({ date }, { replace: true });
  return [isAllowed ? requested : today, select] as const;
}

/** Where the coach edits one client's plan, day by day, with real dates. */
export function PlanPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { client, clients } = useCoachClient();
  const today = useToday();
  const plan = usePlan(client.id);
  const schedule = usePlanSchedule(client.id);
  const [selected, select] = useSelectedDate(schedule.data, today);
  const [isSettingWeeks, setIsSettingWeeks] = useState(false);

  if (plan.isPending || schedule.isPending) return <Spinner />;
  if (plan.isError) return <LoadError error={plan.error} onRetry={plan.refetch} />;
  if (schedule.isError) return <LoadError error={schedule.error} onRetry={schedule.refetch} />;

  const weeks = schedule.data.plan_weeks;
  const shownWeek = weekStart(selected);
  const weekNumber = planWeekOf(schedule.data, selected);
  const days = plan.data.filter((day) => day.week_number === weekNumber);
  // Another week opens on its Sunday, this week on today.
  const showWeek = (start: string) => select(start === weekStart(today) ? today : start);

  function openCopied(target: CopyTarget) {
    const other = clients.find(({ id }) => id === target.clientId);
    const targetSchedule = target.clientId === client.id || !other ? schedule.data! : other;
    const date = nextDateOf(targetSchedule, target.weekNumber, target.dayOfWeek, today);
    void navigate(`/coach/clients/${target.clientId}?date=${date}`);
  }

  return (
    <>
      <HealthNotice clientId={client.id} />
      <div className="mb-3 flex items-center justify-between gap-2">
        <IconButton
          icon="back"
          label={t('history.previousWeek')}
          disabled={shownWeek === weekStart(today)}
          onClick={() => showWeek(addDays(shownWeek, -7))}
        />
        <div aria-live="polite" className="text-center">
          <h2 className="text-lg font-bold">
            {weeks > 1 ? t('plan.weekOf', { week: weekNumber, weeks }) : t('plan.everyWeek')}
          </h2>
          <p className="text-sm text-stone-600">
            {t('history.weekRange', {
              from: formatDate(shownWeek, i18n.language),
              to: formatDate(addDays(shownWeek, 6), i18n.language),
            })}
          </p>
        </div>
        <IconButton
          icon="forward"
          label={t('history.nextWeek')}
          disabled={shownWeek >= lastPlanWeek(schedule.data, today)}
          onClick={() => showWeek(addDays(shownWeek, 7))}
        />
      </div>
      <div className="mb-4 flex justify-center">
        <Button variant="secondary" onClick={() => setIsSettingWeeks(true)}>
          <Icon name="calendar" />
          {t('plan.planLength', { count: weeks })}
        </Button>
      </div>
      <DayPicker
        weekStart={shownWeek}
        today={today}
        days={days}
        selected={selected}
        onSelect={select}
      />
      <DayEditor
        // A fresh editor per day, so no dialog or error carries over.
        key={`${client.id}-${selected}`}
        clientId={client.id}
        date={selected}
        today={today}
        weekNumber={weekNumber}
        weeks={weeks}
        day={days.find((day) => day.day_of_week === weekdayOf(selected))}
        clients={clients}
        onCopied={openCopied}
      />
      {isSettingWeeks && (
        <PlanWeeksDialog
          clientId={client.id}
          schedule={schedule.data}
          today={today}
          days={plan.data}
          onClose={() => setIsSettingWeeks(false)}
        />
      )}
    </>
  );
}
