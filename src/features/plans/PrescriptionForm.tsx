import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { NumberField, TextAreaField } from '@/components/TextField';
import { useForm } from '@/lib/useForm';
import { validators } from '@/lib/validation';
import {
  parsePrescription,
  validateRepsRange,
  type Mode,
  type Prescription,
  type PrescriptionField,
} from './prescription';

const { all, none, number, required, wholeNumber } = validators;

const DEFAULTS: Prescription = {
  sets: 3,
  reps_min: 10,
  reps_max: null,
  duration_seconds: null,
  weight_kg: null,
  rest_seconds: 90,
  notes: '',
};

interface PrescriptionFormProps {
  initial?: Prescription;
  submitLabel: string;
  onSubmit: (prescription: Prescription) => Promise<unknown>;
  onSuccess: () => void;
}

export function PrescriptionForm({
  initial = DEFAULTS,
  submitLabel,
  onSubmit,
  onSuccess,
}: PrescriptionFormProps) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<Mode>(initial.duration_seconds === null ? 'reps' : 'time');
  const isReps = mode === 'reps';

  // The limits match the database constraints.
  const form = useForm<PrescriptionField, unknown>({
    fields: {
      sets: all(required, wholeNumber(1, 20)),
      reps_min: isReps ? all(required, wholeNumber(1, 999)) : none,
      reps_max: isReps ? wholeNumber(1, 999) : none,
      duration_seconds: isReps ? none : all(required, wholeNumber(1, 7200)),
      weight_kg: number(0, 9999),
      rest_seconds: all(required, wholeNumber(0, 3600)),
      notes: none,
    },
    validate: isReps ? validateRepsRange : undefined,
    submit: (values) => onSubmit(parsePrescription(values, mode)),
    onSuccess,
  });

  return (
    <form onSubmit={form.onSubmit} noValidate className="space-y-5">
      <fieldset>
        <legend className="mb-1.5 font-medium">{t('plan.measuredBy')}</legend>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
          {(['reps', 'time'] as const).map((option) => (
            <label
              key={option}
              className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg font-medium outline-brand-700 has-checked:bg-white has-checked:shadow-sm has-focus-visible:outline-2"
            >
              <input
                type="radio"
                name="mode"
                className="sr-only"
                checked={mode === option}
                onChange={() => setMode(option)}
              />
              {t(option === 'reps' ? 'plan.byReps' : 'plan.byTime')}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 items-start gap-4">
        <NumberField
          label={t('plan.setsLabel')}
          defaultValue={initial.sets}
          {...form.fieldProps('sets')}
        />
        <NumberField
          label={t('plan.restLabel')}
          defaultValue={initial.rest_seconds}
          {...form.fieldProps('rest_seconds')}
        />
        {isReps ? (
          <>
            <NumberField
              label={t('plan.repsMinLabel')}
              defaultValue={initial.reps_min ?? ''}
              {...form.fieldProps('reps_min')}
            />
            <NumberField
              label={t('plan.repsMaxLabel')}
              hint={t('plan.repsMaxHint')}
              defaultValue={initial.reps_max ?? ''}
              {...form.fieldProps('reps_max')}
            />
          </>
        ) : (
          <NumberField
            label={t('plan.durationLabel')}
            defaultValue={initial.duration_seconds ?? ''}
            {...form.fieldProps('duration_seconds')}
          />
        )}
        <NumberField
          label={t('plan.weightLabel')}
          hint={t('plan.weightHint')}
          inputMode="decimal"
          step="any"
          defaultValue={initial.weight_kg ?? ''}
          {...form.fieldProps('weight_kg')}
        />
      </div>
      <TextAreaField
        label={t('plan.notesLabel')}
        dir="auto"
        rows={2}
        maxLength={2000}
        defaultValue={initial.notes}
        {...form.fieldProps('notes')}
      />
      {form.errorMessage && <Alert>{form.errorMessage}</Alert>}
      <Button type="submit" className="w-full" isLoading={form.isPending}>
        {submitLabel}
      </Button>
    </form>
  );
}
