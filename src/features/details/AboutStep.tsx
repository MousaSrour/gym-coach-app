import { useTranslation } from 'react-i18next';
import { NumberField, TextField } from '@/components/TextField';
import { useToday } from '@/lib/useToday';
import type { StepProps } from './step';

export function AboutStep({ draft, fieldProps }: StepProps) {
  const { t } = useTranslation();
  const today = useToday();
  return (
    <>
      <TextField
        label={t('details.birthDate')}
        type="date"
        max={today}
        autoComplete="bday"
        defaultValue={draft.birth_date}
        {...fieldProps('birth_date')}
      />
      <NumberField
        label={t('details.height')}
        defaultValue={draft.height_cm}
        {...fieldProps('height_cm')}
      />
      <NumberField
        label={t('details.weight')}
        inputMode="decimal"
        step={0.1}
        defaultValue={draft.weight_kg}
        {...fieldProps('weight_kg')}
      />
    </>
  );
}
