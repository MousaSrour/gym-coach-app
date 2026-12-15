import { useTranslation } from 'react-i18next';
import type { PlanItem } from './api';

/** The name of the coach who added this exercise to the plan. */
export function AddedBy({ coach }: { coach: PlanItem['added_by_coach'] }) {
  const { t } = useTranslation();
  if (!coach) return null;
  return (
    <p className="mt-2 text-sm text-stone-600">
      {t('plan.addedBy')} <bdi>{coach.full_name}</bdi>
    </p>
  );
}
