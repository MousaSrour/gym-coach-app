import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/Button';
import { Message } from '@/components/Message';
import { PageHeader } from '@/components/PageHeader';
import { SelectField, TextField } from '@/components/TextField';
import { formatDate } from '@/lib/dates';
import type { Person } from './api';
import { MoveClientDialog } from './MoveClientDialog';
import { PeopleData } from './PeopleData';
import { clientsOf, coachesOf, filterClients } from './people';
import { PersonCard } from './PersonCard';

export function AdminClientsPage() {
  const { t } = useTranslation();
  return (
    <>
      <PageHeader title={t('nav.clients')} />
      <PeopleData>
        {(people) =>
          clientsOf(people).length === 0 ? (
            <Message title={t('admin.clientsEmpty')} body={t('admin.clientsEmptyBody')} />
          ) : (
            <ClientList people={people} />
          )
        }
      </PeopleData>
    </>
  );
}

function ClientList({ people }: { people: Person[] }) {
  const { t, i18n } = useTranslation();
  const [text, setText] = useState('');
  // In the URL, so a coach's card can link to their clients.
  const [params, setParams] = useSearchParams();
  const coachId = params.get('coach') ?? '';
  const [moving, setMoving] = useState<Person | null>(null);
  const coaches = coachesOf(people);
  const clients = filterClients(people, { text, coachId });

  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-3">
        <TextField
          label={t('admin.search')}
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <SelectField
          label={t('admin.coach')}
          value={coachId}
          onChange={({ target: { value } }) =>
            setParams(value ? { coach: value } : {}, { replace: true })
          }
        >
          <option value="">{t('admin.allCoaches')}</option>
          {coaches.map((coach) => (
            <option key={coach.id} value={coach.id}>
              {coach.full_name}
            </option>
          ))}
        </SelectField>
      </div>
      {clients.length === 0 ? (
        <Message title={t('admin.noMatch')} />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {clients.map((client) => (
            <PersonCard
              key={client.id}
              person={client}
              details={[
                <>
                  {t('admin.coach')}:{' '}
                  <bdi>{coaches.find(({ id }) => id === client.coach_id)?.full_name}</bdi>
                </>,
                t(client.has_details ? 'admin.hasDetails' : 'admin.noDetails'),
                client.training_days > 0
                  ? t('admin.trainingDays', { count: client.training_days })
                  : t('admin.noPlan'),
                client.last_workout_on
                  ? t('admin.lastWorkout', {
                      date: formatDate(client.last_workout_on, i18n.language),
                    })
                  : t('admin.neverTrained'),
                t('admin.workouts', { count: client.workouts_in_week }),
              ]}
              action={
                <Button variant="secondary" onClick={() => setMoving(client)}>
                  {t('admin.move')}
                </Button>
              }
            />
          ))}
        </ul>
      )}
      {moving && (
        <MoveClientDialog client={moving} coaches={coaches} onClose={() => setMoving(null)} />
      )}
    </>
  );
}
