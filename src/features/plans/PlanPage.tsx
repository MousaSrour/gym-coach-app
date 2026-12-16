import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { LoadError } from '@/components/LoadError';
import { Spinner } from '@/components/Spinner';
import { useCoachClient } from '@/features/clients/coachClient';
import { HealthNotice } from '@/features/details/HealthNotice';
import { WEEKDAYS, weekdayInIsrael } from '@/lib/weekdays';
import { usePlan } from './api';
import { DayEditor } from './DayEditor';
import { DayPicker } from './DayPicker';

/** The selected day is kept in the URL, so "back" and reload keep the place. */
function useSelectedDay() {
  const [params, setParams] = useSearchParams();
  const [today] = useState(() => weekdayInIsrael());
  const fromUrl = WEEKDAYS.find((day) => String(day) === params.get('day'));
  const select = (day: number) => setParams({ day: String(day) }, { replace: true });
  return [fromUrl ?? today, select] as const;
}

/** Where the coach edits one client's weekly plan. */
export function PlanPage() {
  const navigate = useNavigate();
  const { client, clients } = useCoachClient();
  const plan = usePlan(client.id);
  const [selectedDay, selectDay] = useSelectedDay();

  if (plan.isPending) return <Spinner />;
  if (plan.isError) return <LoadError error={plan.error} onRetry={plan.refetch} />;

  return (
    <>
      <HealthNotice clientId={client.id} />
      <DayPicker days={plan.data} selected={selectedDay} onSelect={selectDay} />
      <DayEditor
        // A fresh editor per day, so no dialog or error carries over.
        key={`${client.id}-${selectedDay}`}
        clientId={client.id}
        dayOfWeek={selectedDay}
        day={plan.data.find((day) => day.day_of_week === selectedDay)}
        clients={clients}
        onCopied={(target) =>
          void navigate(`/coach/clients/${target.clientId}?day=${target.dayOfWeek}`)
        }
      />
    </>
  );
}
