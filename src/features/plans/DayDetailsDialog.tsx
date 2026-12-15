import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { TextAreaField, TextField } from '@/components/TextField';
import { useForm } from '@/lib/useForm';
import { validators } from '@/lib/validation';
import type { PlanDay } from '@/types/models';

type Details = Pick<PlanDay, 'title' | 'notes'>;

interface DayDetailsDialogProps {
  initial: Details | undefined;
  onSave: (details: Details) => Promise<unknown>;
  onClose: () => void;
}

export function DayDetailsDialog({ initial, onSave, onClose }: DayDetailsDialogProps) {
  const { t } = useTranslation();
  const form = useForm({
    fields: { title: validators.none, notes: validators.none },
    submit: ({ title, notes }) => onSave({ title: title.trim(), notes: notes.trim() }),
    onSuccess: onClose,
  });

  return (
    <Dialog title={t('plan.dayDetails')} onClose={onClose}>
      <form onSubmit={form.onSubmit} noValidate className="space-y-5">
        <TextField
          label={t('plan.dayTitleLabel')}
          placeholder={t('plan.dayTitleExample')}
          dir="auto"
          maxLength={120}
          defaultValue={initial?.title}
          {...form.fieldProps('title')}
        />
        <TextAreaField
          label={t('plan.dayNotesLabel')}
          dir="auto"
          maxLength={2000}
          defaultValue={initial?.notes}
          {...form.fieldProps('notes')}
        />
        {form.errorMessage && <Alert>{form.errorMessage}</Alert>}
        <Button type="submit" className="w-full" isLoading={form.isPending}>
          {t('common.save')}
        </Button>
      </form>
    </Dialog>
  );
}
