import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { buttonClass } from '@/components/buttonClass';
import { TextField } from '@/components/TextField';
import type { Invite } from '@/types/models';
import { inviteUrl, useInvitee } from './api';

export function ShareInvite({ invite }: { invite: Invite }) {
  const { t } = useTranslation();
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const invitee = useInvitee();
  const url = inviteUrl(invite.code);
  const message = t(`invites.message.${invitee}`, { name: invite.client_name, url });

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  }

  return (
    <div className="space-y-4">
      <p>{t('invites.shareBody', { name: invite.client_name })}</p>
      <TextField
        label={t('invites.link')}
        hint={copyState === 'failed' ? t('invites.copyFailed') : undefined}
        dir="ltr"
        readOnly
        value={url}
        onFocus={(event) => event.target.select()}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
          className={buttonClass()}
        >
          {t('invites.whatsapp')}
        </a>
        <Button variant="secondary" onClick={copy}>
          <span aria-live="polite">
            {t(copyState === 'copied' ? 'invites.copied' : 'invites.copy')}
          </span>
        </Button>
      </div>
    </div>
  );
}
