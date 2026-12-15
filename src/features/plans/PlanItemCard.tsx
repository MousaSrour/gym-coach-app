import { useTranslation } from 'react-i18next';
import { IconButton } from '@/components/IconButton';
import { ExerciseSummary } from '@/features/exercises/ExerciseSummary';
import type { PlanItem } from './api';
import { describePrescription } from './prescription';

interface PlanItemCardProps {
  item: PlanItem;
  isFirst: boolean;
  isLast: boolean;
  isBusy: boolean;
  onMove: (offset: -1 | 1) => void;
  onEdit: () => void;
  onRemove: () => void;
}

export function PlanItemCard({
  item,
  isFirst,
  isLast,
  isBusy,
  onMove,
  onEdit,
  onRemove,
}: PlanItemCardProps) {
  const { t } = useTranslation();
  const name = item.exercise.name_he;
  return (
    <li className="rounded-xl border border-stone-200 bg-white p-3">
      <ExerciseSummary exercise={item.exercise} />
      <ul className="mt-3 flex flex-wrap gap-2">
        {describePrescription(t, item).map((part) => (
          <li
            key={part}
            className="rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-medium text-brand-800"
          >
            {part}
          </li>
        ))}
      </ul>
      {item.notes && (
        <p dir="auto" className="mt-2 text-sm whitespace-pre-line text-stone-600">
          {item.notes}
        </p>
      )}
      <div className="mt-2 flex items-center gap-1 border-t border-stone-100 pt-2">
        <IconButton
          icon="up"
          label={t('plan.moveUp', { name })}
          disabled={isFirst || isBusy}
          onClick={() => onMove(-1)}
        />
        <IconButton
          icon="down"
          label={t('plan.moveDown', { name })}
          disabled={isLast || isBusy}
          onClick={() => onMove(1)}
        />
        <IconButton
          icon="edit"
          label={t('plan.editNamed', { name })}
          className="ms-auto"
          onClick={onEdit}
        />
        <IconButton icon="trash" label={t('plan.removeNamed', { name })} onClick={onRemove} />
      </div>
    </li>
  );
}
