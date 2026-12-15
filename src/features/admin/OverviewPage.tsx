import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/PageHeader';
import type { Person } from './api';
import { PeopleData } from './PeopleData';
import { summarize } from './people';

/** The state of the gym at a glance, and which clients need attention. */
export function OverviewPage() {
  const { t } = useTranslation();
  return (
    <>
      <PageHeader title={t('nav.overview')} />
      <PeopleData>{(people) => <Overview people={people} />}</PeopleData>
    </>
  );
}

function Overview({ people }: { people: Person[] }) {
  const { t } = useTranslation();
  const summary = summarize(people);
  const numbers = [
    { label: t('admin.activeCoaches'), value: summary.coachCount },
    { label: t('admin.activeClients'), value: summary.clientCount },
    { label: t('admin.trainedThisWeek'), value: summary.trainedCount },
    { label: t('admin.workoutsThisWeek'), value: summary.workoutCount },
  ];
  const coachName = (client: Person) =>
    people.find(({ id }) => id === client.coach_id)?.full_name ?? '';

  return (
    <>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {numbers.map(({ label, value }) => (
          <div
            key={label}
            className="flex flex-col-reverse justify-end gap-1 rounded-xl border border-stone-200 bg-white p-4"
          >
            <dt className="text-sm text-stone-600">{label}</dt>
            <dd className="text-3xl font-bold text-brand-800">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 grid items-start gap-8 sm:grid-cols-2">
        <ClientNames title={t('admin.quietTitle')} clients={summary.quiet} coachName={coachName} />
        <ClientNames
          title={t('admin.noPlanTitle')}
          clients={summary.withoutPlan}
          coachName={coachName}
        />
      </div>
    </>
  );
}

interface ClientNamesProps {
  title: string;
  clients: Person[];
  coachName: (client: Person) => string;
}

function ClientNames({ title, clients, coachName }: ClientNamesProps) {
  const { t } = useTranslation();
  return (
    <section>
      <h2 className="mb-3 text-lg font-bold">
        {title} ({clients.length})
      </h2>
      {clients.length === 0 ? (
        <p className="text-stone-600">{t('admin.nobody')}</p>
      ) : (
        <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200 bg-white">
          {clients.map((client) => (
            <li key={client.id} className="px-4 py-3">
              <span className="block font-semibold">
                <bdi>{client.full_name}</bdi>
              </span>
              <span className="block text-sm text-stone-600">
                {t('admin.coach')}: <bdi>{coachName(client)}</bdi>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
