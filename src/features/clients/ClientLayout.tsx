import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useParams } from 'react-router';
import { BackLink } from '@/components/BackLink';
import { Button } from '@/components/Button';
import { buttonClass } from '@/components/buttonClass';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { LoadError } from '@/components/LoadError';
import { Message } from '@/components/Message';
import { PageHeader } from '@/components/PageHeader';
import { Spinner } from '@/components/Spinner';
import { useClients, useSetClientActive } from './api';
import type { CoachClientContext } from './coachClient';

/** Name, access and tabs around everything the coach sees about one client. */
export function ClientLayout() {
  const { t } = useTranslation();
  const { clientId = '' } = useParams();
  const clients = useClients();
  const setActive = useSetClientActive();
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

  const tabs = [
    { to: `/coach/clients/${clientId}`, label: t('clients.planTab') },
    { to: `/coach/clients/${clientId}/history`, label: t('clients.historyTab') },
    { to: `/coach/clients/${clientId}/details`, label: t('clients.detailsTab') },
  ];

  return (
    <>
      <BackLink to="/coach/clients">{t('clients.title')}</BackLink>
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
      <nav aria-label={client.full_name} className="mb-6 flex border-b border-stone-200">
        {tabs.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end
            className="-mb-px flex min-h-12 flex-1 items-center justify-center border-b-2 border-transparent px-2 text-center font-medium text-stone-600 -outline-offset-2 outline-brand-700 focus-visible:outline-2 aria-[current=page]:border-brand-700 aria-[current=page]:text-brand-700 sm:flex-none sm:px-4"
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <Outlet context={{ client, clients: clients.data } satisfies CoachClientContext} />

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
