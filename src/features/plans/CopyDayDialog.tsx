import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { SelectField } from '@/components/TextField';
import { dbErrorKey, isRaised } from '@/lib/errors';
import { WEEKDAYS, weekdayName } from '@/lib/weekdays';
import type { PlanDay, Profile } from '@/types/models';
import { useCopyDay, type CopyTarget } from './api';

interface CopyDayDialogProps {
  source: PlanDay;
  clients: Profile[];
  onCopied: (target: CopyTarget) => void;
  onClose: () => void;
}

export function CopyDayDialog({ source, clients, onCopied, onClose }: CopyDayDialogProps) {
  const { t, i18n } = useTranslation();
  const copy = useCopyDay(source.id);
  const [clientId, setClientId] = useState(source.client_id);
  const [dayOfWeek, setDayOfWeek] = useState((source.day_of_week + 1) % 7);

  const isSameDay = clientId === source.client_id && dayOfWeek === source.day_of_week;
  const needsReplace = isRaised(copy.error, 'target_not_empty');
  const submit = (replace: boolean) =>
    copy.mutate(
      { clientId, dayOfWeek, replace },
      { onSuccess: (_result, target) => onCopied(target) },
    );

  return (
    <Dialog title={t('plan.copyDay')} onClose={onClose}>
      <div className="space-y-5">
        <SelectField
          label={t('plan.copyToClient')}
          value={clientId}
          onChange={(event) => {
            setClientId(event.target.value);
            copy.reset();
          }}
        >
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.full_name}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={t('plan.copyToDay')}
          hint={isSameDay ? t('plan.copySameDay') : undefined}
          value={dayOfWeek}
          onChange={(event) => {
            setDayOfWeek(Number(event.target.value));
            copy.reset();
          }}
        >
          {WEEKDAYS.map((day) => (
            <option key={day} value={day}>
              {weekdayName(day, i18n.language)}
            </option>
          ))}
        </SelectField>
        {copy.error && (
          <Alert>{needsReplace ? t('plan.copyNotEmpty') : t(dbErrorKey(copy.error))}</Alert>
        )}
        <Button
          variant={needsReplace ? 'danger' : 'primary'}
          className="w-full"
          disabled={isSameDay}
          isLoading={copy.isPending}
          onClick={() => submit(needsReplace)}
        >
          {t(needsReplace ? 'plan.copyReplace' : 'plan.copyAction')}
        </Button>
      </div>
    </Dialog>
  );
}
