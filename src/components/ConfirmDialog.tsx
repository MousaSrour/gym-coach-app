import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { dbErrorKey } from '@/lib/errors';
import { Alert } from './Alert';
import { Button } from './Button';
import { Dialog } from './Dialog';

interface ConfirmDialogProps {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => Promise<unknown>;
  onClose: () => void;
  /** Red for actions that take something away, the usual colour for the others. */
  tone?: 'danger' | 'primary';
}

/** Asks before an action and stays open, with a message, if the action fails. */
export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  onConfirm,
  onClose,
  tone = 'danger',
}: ConfirmDialogProps) {
  const { t } = useTranslation();
  const action = useMutation({ mutationFn: onConfirm, onSuccess: onClose });
  return (
    <Dialog title={title} onClose={onClose}>
      <div className="space-y-5">
        {action.error && <Alert>{t(dbErrorKey(action.error))}</Alert>}
        <p>{body}</p>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button variant={tone} isLoading={action.isPending} onClick={() => action.mutate()}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
