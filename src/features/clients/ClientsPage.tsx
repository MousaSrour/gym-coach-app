import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { LoadError } from '@/components/LoadError';
import { Message } from '@/components/Message';
import { PageHeader } from '@/components/PageHeader';
import { Spinner } from '@/components/Spinner';
import { useClients } from './api';
import { InviteDialog } from './InviteDialog';
import { OpenInvites } from './OpenInvites';

export function ClientsPage() {
  const { t } = useTranslation();
  const clients = useClients();
  const [isInviting, setIsInviting] = useState(false);

  return (
    <>
      <PageHeader
        title={t('clients.title')}
        action={
          <Button onClick={() => setIsInviting(true)}>
            <Icon name="plus" />
            {t('clients.invite')}
          </Button>
        }
      />
      {clients.isPending ? (
        <Spinner />
      ) : clients.isError ? (
        <LoadError error={clients.error} onRetry={clients.refetch} />
      ) : clients.data.length === 0 ? (
        <Message title={t('clients.emptyTitle')} body={t('clients.emptyBody')} />
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {clients.data.map((client) => (
            <li key={client.id}>
              <Link
                to={`/coach/clients/${client.id}`}
                className="flex min-h-16 items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 outline-brand-700 hover:bg-stone-100 focus-visible:outline-2"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">
                    <bdi>{client.full_name}</bdi>
                  </span>
                  {!client.is_active && (
                    <span className="text-sm text-red-700">{t('clients.paused')}</span>
                  )}
                </span>
                <Icon name="forward" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <OpenInvites />
      {isInviting && <InviteDialog onClose={() => setIsInviting(false)} />}
    </>
  );
}
