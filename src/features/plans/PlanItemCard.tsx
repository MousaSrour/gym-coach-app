import { useTranslation } from 'react-i18next';
import { IconButton } from '@/components/IconButton';
import { ExerciseSummary } from '@/features/exercises/ExerciseSummary';
import { useProfile } from '@/features/auth/authContext';
import { AddedBy } from './AddedBy';
import type { PlanItem } from './api';
import { PrescriptionTags } from './PrescriptionTags';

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
  const { id: ownId } = useProfile();
  const name = item.exercise.name_he;
  return (
    <li className="rounded-xl border border-stone-200 bg-white p-3">
      <ExerciseSummary exercise={item.exercise} />
      <PrescriptionTags prescription={item} />
      {/* Worth mentioning only when the client came from another coach. */}
      {item.added_by !== ownId && <AddedBy coach={item.added_by_coach} />}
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
