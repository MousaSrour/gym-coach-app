import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { SelectField } from '@/components/TextField';
import { dbErrorKey } from '@/lib/errors';
import { useMoveClient, type Person } from './api';

interface MoveClientDialogProps {
  client: Person;
  coaches: Person[];
  onClose: () => void;
}

/** Hands a client, with plan and history, to another active coach. */
export function MoveClientDialog({ client, coaches, onClose }: MoveClientDialogProps) {
  const { t } = useTranslation();
  const move = useMoveClient();
  const options = coaches.filter(
    (coach) => coach.is_active && !coach.awaiting_approval && coach.id !== client.coach_id,
  );
  const [coachId, setCoachId] = useState(options[0]?.id);
  const current = coaches.find(({ id }) => id === client.coach_id)?.full_name;

  return (
    <Dialog title={t('admin.moveTitle', { name: client.full_name })} onClose={onClose}>
      {!coachId ? (
        <p>{t('admin.moveNoCoaches')}</p>
      ) : (
        <div className="space-y-5">
          <SelectField
            label={t('admin.newCoach')}
            value={coachId}
            onChange={(event) => setCoachId(event.target.value)}
          >
            {options.map((coach) => (
              <option key={coach.id} value={coach.id}>
                {coach.full_name}
              </option>
            ))}
          </SelectField>
          <p>{t('admin.moveBody', { coach: current })}</p>
          {move.error && <Alert>{t(dbErrorKey(move.error))}</Alert>}
          <Button
            className="w-full"
            isLoading={move.isPending}
            onClick={() => move.mutate({ clientId: client.id, coachId }, { onSuccess: onClose })}
          >
            {t('admin.move')}
          </Button>
        </div>
      )}
    </Dialog>
  );
}
