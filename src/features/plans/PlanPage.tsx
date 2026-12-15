import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { Button } from '@/components/Button';
import { buttonClass } from '@/components/buttonClass';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Icon } from '@/components/Icon';
import { LoadError } from '@/components/LoadError';
import { Message } from '@/components/Message';
import { PageHeader } from '@/components/PageHeader';
import { Spinner } from '@/components/Spinner';
import { useClients, useSetClientActive } from '@/features/clients/api';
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

export function PlanPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { clientId = '' } = useParams();
  const clients = useClients();
  const plan = usePlan(clientId);
  const setActive = useSetClientActive();
  const [selectedDay, selectDay] = useSelectedDay();
  const [isChangingAccess, setIsChangingAccess] = useState(false);

  if (clients.isPending) return <Spinner />;
  if (clients.isError) return <LoadError error={clients.error} onRetry={clients.refetch} />;

  const client = clients.data.find(({ id }) => id === clientId);
  if (!client) {
    return (
      <Message
        title={t('clients.notFound')}
        action={
          <Link to="/coach/clients" className={buttonClass()}>
            {t('clients.title')}
          </Link>
        }
      />
    );
  }

  return (
    <>
      <Link
        to="/coach/clients"
        className="mb-2 inline-flex min-h-11 items-center gap-1 font-medium text-brand-700"
      >
        <Icon name="back" />
        {t('clients.title')}
      </Link>
      <PageHeader
        title={client.full_name}
        action={
          <Button variant="secondary" onClick={() => setIsChangingAccess(true)}>
            {t(client.is_active ? 'clients.pause' : 'clients.resume')}
          </Button>
        }
      />
      {!client.is_active && (
        <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-red-800">
          {t('clients.pausedNotice')}
        </p>
      )}

      {plan.isPending ? (
        <Spinner />
      ) : plan.isError ? (
        <LoadError error={plan.error} onRetry={plan.refetch} />
      ) : (
        <>
          <DayPicker days={plan.data} selected={selectedDay} onSelect={selectDay} />
          <DayEditor
            // A fresh editor per day, so no dialog or error carries over.
            key={`${clientId}-${selectedDay}`}
            clientId={clientId}
            dayOfWeek={selectedDay}
            day={plan.data.find((day) => day.day_of_week === selectedDay)}
            clients={clients.data}
            onCopied={(target) =>
              void navigate(`/coach/clients/${target.clientId}?day=${target.dayOfWeek}`)
            }
          />
        </>
      )}

      {isChangingAccess && (
        <ConfirmDialog
          title={t(client.is_active ? 'clients.pauseTitle' : 'clients.resumeTitle', {
            name: client.full_name,
          })}
          body={t(client.is_active ? 'clients.pauseBody' : 'clients.resumeBody')}
          confirmLabel={t(client.is_active ? 'clients.pause' : 'clients.resume')}
          onConfirm={() => setActive.mutateAsync({ id: client.id, isActive: !client.is_active })}
          onClose={() => setIsChangingAccess(false)}
        />
      )}
    </>
  );
}
