import { useMutation } from '@tanstack/react-query';
import type { FocusEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Icon } from '@/components/Icon';
import { NumberField } from '@/components/TextField';
import type { SetLog, SetResult } from '@/features/logs/api';
import type { PlanItem } from '@/features/plans/api';
import { dbErrorKey } from '@/lib/errors';
import { useForm } from '@/lib/useForm';
import { validators } from '@/lib/validation';

interface SetRowProps {
  item: PlanItem;
  setNumber: number;
  log: SetLog | undefined;
  canLog: boolean;
  /** Saves the set, or unticks it when given null. */
  onLog: (result: SetResult | null) => Promise<void>;
}

const toNumber = (text: string) => (text.trim() ? Number(text) : null);

/** One set: optional real numbers and a big tick. A ticked set saves its edits by itself. */
export function SetRow({ item, setNumber, log, canLog, onLog }: SetRowProps) {
  const { t } = useTranslation();
  const isTimed = item.duration_seconds !== null;
  const isDone = log !== undefined;
  const savedAmount = (isTimed ? log?.duration_done : log?.reps_done) ?? null;
  const savedWeight = log?.weight_done ?? null;

  const form = useForm({
    fields: {
      amount: validators.wholeNumber(0, isTimed ? 7200 : 999),
      weight: validators.number(0, 9999),
    },
    submit: (values) => {
      const amount = toNumber(values.amount);
      return onLog({
        reps_done: isTimed ? null : amount,
        duration_done: isTimed ? amount : null,
        weight_done: toNumber(values.weight),
      });
    },
  });
  const untick = useMutation({ mutationFn: () => onLog(null) });
  const errorMessage = form.errorMessage ?? (untick.error && t(dbErrorKey(untick.error)));

  function saveEdit({ currentTarget: input }: FocusEvent<HTMLInputElement>) {
    const saved = input.name === 'amount' ? savedAmount : savedWeight;
    if (isDone && toNumber(input.value) !== saved) input.form?.requestSubmit();
  }

  const setName = t('client.setNumber', { number: setNumber });
  return (
    <li>
      <form
        noValidate
        aria-label={setName}
        onSubmit={form.onSubmit}
        className={`rounded-xl border-2 p-3 ${isDone ? 'border-brand-700 bg-brand-50' : 'border-stone-200 bg-white'}`}
      >
        <fieldset disabled={!canLog} className="flex items-start gap-3">
          <span aria-hidden className="mt-10 w-5 shrink-0 text-center text-lg font-bold">
            {setNumber}
          </span>
          <div className="min-w-0 flex-1">
            <NumberField
              label={t(isTimed ? 'client.secondsDone' : 'plan.repsMinLabel')}
              defaultValue={savedAmount ?? ''}
              placeholder={String(item.duration_seconds ?? item.reps_max ?? item.reps_min ?? '')}
              onBlur={saveEdit}
              {...form.fieldProps('amount')}
            />
          </div>
          <div className="min-w-0 flex-1">
            <NumberField
              label={t('client.weightDone')}
              inputMode="decimal"
              step="any"
              defaultValue={savedWeight ?? ''}
              placeholder={item.weight_kg === null ? '' : String(item.weight_kg)}
              onBlur={saveEdit}
              {...form.fieldProps('weight')}
            />
          </div>
          <button
            // Separate elements, so that unticking can never submit the form.
            key={isDone ? 'untick' : 'tick'}
            type={isDone ? 'button' : 'submit'}
            aria-pressed={isDone}
            aria-label={t('client.markDone', { set: setName })}
            onClick={isDone ? () => untick.mutate() : undefined}
            className="mt-7.5 grid size-12 shrink-0 place-items-center rounded-xl border-2 border-stone-300 bg-white text-stone-400 outline-offset-2 outline-brand-700 focus-visible:outline-2 disabled:opacity-50 aria-pressed:border-brand-700 aria-pressed:bg-brand-700 aria-pressed:text-white"
          >
            <Icon name="check" />
          </button>
        </fieldset>
        {errorMessage && (
          <div className="mt-3">
            <Alert>{errorMessage}</Alert>
          </div>
        )}
      </form>
    </li>
  );
}
