import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { IconButton } from '@/components/IconButton';
import { LoadError } from '@/components/LoadError';
import type { Invite } from '@/types/models';
import { useDeleteInvite, useOpenInvites } from './api';
import { InviteDialog } from './InviteDialog';

/** Invites nobody has used yet, including expired ones. */
export function OpenInvites() {
  const { t, i18n } = useTranslation();
  const invites = useOpenInvites();
  const remove = useDeleteInvite();
  const [sharing, setSharing] = useState<Invite | null>(null);
  const [removing, setRemoving] = useState<Invite | null>(null);
  const [now] = useState(() => Date.now());

  if (invites.isError) return <LoadError error={invites.error} onRetry={invites.refetch} />;
  if (!invites.data?.length) return null;

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'long' }).format(new Date(iso));

  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-bold">{t('invites.openTitle')}</h2>
      <ul className="space-y-2">
        {invites.data.map((invite) => {
          const isExpired = Date.parse(invite.expires_at) <= now;
          return (
            <li
              key={invite.id}
              className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white p-2 ps-4"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">
                  <bdi>{invite.client_name}</bdi>
                </p>
                <p className={`text-sm ${isExpired ? 'text-red-700' : 'text-stone-600'}`}>
                  {isExpired
                    ? t('invites.expired')
                    : t('invites.expiresOn', { date: formatDate(invite.expires_at) })}
                </p>
              </div>
              {!isExpired && (
                <Button variant="secondary" onClick={() => setSharing(invite)}>
                  {t('invites.share')}
                </Button>
              )}
              <IconButton
                icon="trash"
                label={t('invites.removeNamed', { name: invite.client_name })}
                onClick={() => setRemoving(invite)}
              />
            </li>
          );
        })}
      </ul>

      {sharing && <InviteDialog invite={sharing} onClose={() => setSharing(null)} />}
      {removing && (
        <ConfirmDialog
          title={t('invites.removeTitle')}
          body={t('invites.removeBody', { name: removing.client_name })}
          confirmLabel={t('common.delete')}
          onConfirm={() => remove.mutateAsync(removing.id)}
          onClose={() => setRemoving(null)}
        />
      )}
    </section>
  );
}
