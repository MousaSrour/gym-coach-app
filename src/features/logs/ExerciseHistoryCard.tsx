import { useTranslation } from 'react-i18next';
import { describePrescription } from '@/features/plans/prescription';
import { describeResult } from './describeResult';
import type { ExerciseHistory } from './groupHistory';

/** Planned against done, for one exercise on one day. */
export function ExerciseHistoryCard({ sets }: Pick<ExerciseHistory, 'sets'>) {
  const { t } = useTranslation();
  const plan = sets[0];
  const planned = describePrescription(t, {
    sets: plan.planned_sets,
    reps_min: plan.planned_reps_min,
    reps_max: plan.planned_reps_max,
    duration_seconds: plan.planned_duration_seconds,
    weight_kg: plan.planned_weight_kg,
    rest_seconds: 0,
  });
  return (
    <li className="rounded-xl border border-stone-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <h4 className="font-semibold">
          <bdi lang="he">{plan.exercise_name_he}</bdi>
        </h4>
        <span className="shrink-0 rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-medium text-brand-800">
          {t('client.progressShort', { done: sets.length, total: plan.planned_sets })}
        </span>
      </div>
      <p className="text-sm text-stone-600">
        {t('history.planned')} {planned.join(' · ')}
      </p>
      <ol className="mt-2 space-y-1">
        {sets.map((set) => (
          <li key={set.id}>
            <span className="font-medium">
              {t('client.setNumber', { number: set.set_number })}:
            </span>{' '}
            {describeResult(t, set).join(' · ') || t('history.noDetails')}
          </li>
        ))}
      </ol>
    </li>
  );
}
