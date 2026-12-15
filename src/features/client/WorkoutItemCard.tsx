import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Icon } from '@/components/Icon';
import { ExerciseSummary } from '@/features/exercises/ExerciseSummary';
import type { SetLog, SetRef, SetResult } from '@/features/logs/api';
import { describeResult } from '@/features/logs/describeResult';
import { AddedBy } from '@/features/plans/AddedBy';
import type { PlanItem } from '@/features/plans/api';
import { PrescriptionTags } from '@/features/plans/PrescriptionTags';

const NO_DETAILS: SetResult = { reps_done: null, duration_done: null, weight_done: null };

interface WorkoutItemCardProps {
  item: PlanItem;
  date: string;
  logs: SetLog[];
  canLog: boolean;
  onLog: (change: { set: SetRef; result: SetResult | null }) => void;
}

/** One exercise of the day: opens its page, or ticks sets on the spot. */
export function WorkoutItemCard({ item, date, logs, canLog, onLog }: WorkoutItemCardProps) {
  const { t } = useTranslation();
  const [toRemove, setToRemove] = useState<SetRef | null>(null);

  function toggle(setNumber: number) {
    const set = { plan_exercise_id: item.id, performed_on: date, set_number: setNumber };
    const log = logs.find((entry) => entry.set_number === setNumber);
    if (!log) onLog({ set, result: NO_DETAILS });
    else if (describeResult(t, log).length > 0) setToRemove(set);
    else onLog({ set, result: null });
  }

  return (
    <li className="rounded-xl border border-stone-200 bg-white p-3">
      <Link
        to={`/day/${date}/exercise/${item.id}`}
        className="flex items-center gap-2 rounded-lg outline-brand-700 focus-visible:outline-2"
      >
        <ExerciseSummary exercise={item.exercise} />
        <Icon name="forward" />
      </Link>
      <PrescriptionTags prescription={item} />
      <AddedBy coach={item.added_by_coach} />
      <div role="group" aria-label={t('client.setsOf', { name: item.exercise.name_he })}>
        <div className="mt-3 flex flex-wrap gap-2">
          {Array.from({ length: item.sets }, (_, index) => index + 1).map((setNumber) => {
            const isDone = logs.some((log) => log.set_number === setNumber);
            return (
              <button
                key={setNumber}
                type="button"
                aria-pressed={isDone}
                aria-label={t('client.setNumber', { number: setNumber })}
                disabled={!canLog}
                onClick={() => toggle(setNumber)}
                className="grid size-12 place-items-center rounded-xl border-2 border-stone-300 bg-white text-lg font-bold outline-offset-2 outline-brand-700 focus-visible:outline-2 disabled:opacity-50 aria-pressed:border-brand-700 aria-pressed:bg-brand-700 aria-pressed:text-white"
              >
                {isDone ? <Icon name="check" /> : setNumber}
              </button>
            );
          })}
        </div>
      </div>
      {toRemove && (
        <ConfirmDialog
          title={t('client.untickTitle', { number: toRemove.set_number })}
          body={t('client.untickBody')}
          confirmLabel={t('common.remove')}
          onConfirm={() => {
            onLog({ set: toRemove, result: null });
            return Promise.resolve();
          }}
          onClose={() => setToRemove(null)}
        />
      )}
    </li>
  );
}
