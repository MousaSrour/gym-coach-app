import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { TextField } from '@/components/TextField';
import { useForm } from '@/lib/useForm';
import { validators } from '@/lib/validation';
import type { Invite } from '@/types/models';
import { useCreateInvite, useInvitee } from './api';
import { ShareInvite } from './ShareInvite';

interface InviteDialogProps {
  /** Pass an existing invite to share it again. */
  invite?: Invite;
  onClose: () => void;
}

export function InviteDialog({ invite: existing, onClose }: InviteDialogProps) {
  const { t } = useTranslation();
  const create = useCreateInvite();
  const invitee = useInvitee();
  const [invite, setInvite] = useState(existing);
  const form = useForm({
    fields: { client_name: validators.required },
    submit: ({ client_name }) => create.mutateAsync(client_name.trim()),
    onSuccess: setInvite,
  });

  return (
    <Dialog title={t(`invites.title.${invitee}`)} onClose={onClose}>
      {invite ? (
        <ShareInvite invite={invite} />
      ) : (
        <form onSubmit={form.onSubmit} noValidate className="space-y-5">
          <TextField
            label={t(`invites.name.${invitee}`)}
            hint={t('invites.nameHint')}
            maxLength={80}
            autoComplete="off"
            {...form.fieldProps('client_name')}
          />
          {invitee === 'coach' && (
            <p className="rounded-xl bg-brand-50 px-4 py-3 text-brand-800">
              {t('invites.pilotNote')}
            </p>
          )}
          {form.errorMessage && <Alert>{form.errorMessage}</Alert>}
          <Button type="submit" className="w-full" isLoading={form.isPending}>
            {t('invites.create')}
          </Button>
        </form>
      )}
    </Dialog>
  );
}
