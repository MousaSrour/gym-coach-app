import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { buttonClass } from '@/components/buttonClass';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Dialog } from '@/components/Dialog';
import { Icon } from '@/components/Icon';
import { IconButton } from '@/components/IconButton';
import { Message } from '@/components/Message';
import { formatDate, weekdayOf, weekStart } from '@/lib/dates';
import { dbErrorKey } from '@/lib/errors';
import type { Profile } from '@/types/models';
import { AddItemDialog } from './AddItemDialog';
import {
  useAddItem,
  useClearDay,
  useRemoveItem,
  useReorderItems,
  useSaveDay,
  useUpdateItem,
  type CopyTarget,
  type PlanDayWithItems,
  type PlanItem,
} from './api';
import { CopyDayDialog } from './CopyDayDialog';
import { DayDetailsDialog } from './DayDetailsDialog';
import { moveItem } from './moveItem';
import { PlanItemCard } from './PlanItemCard';
import { PrescriptionForm } from './PrescriptionForm';

type OpenDialog =
  { type: 'add' | 'details' | 'copy' | 'clear' } | { type: 'edit' | 'remove'; item: PlanItem };

interface DayEditorProps {
  clientId: string;
  date: string;
  today: string;
  /** The week of the plan that runs on this date, and how many weeks the plan has. */
  weekNumber: number;
  weeks: number;
  day: PlanDayWithItems | undefined;
  clients: Profile[];
  onCopied: (target: CopyTarget) => void;
}

export function DayEditor(props: DayEditorProps) {
  return props.date < props.today ? <PastDay {...props} /> : <OpenDay {...props} />;
}

/** Days that have passed can't change: what the client did is in the history. */
function PastDay({ clientId, date }: DayEditorProps) {
  const { t, i18n } = useTranslation();
  return (
    <section aria-labelledby="day-heading">
      <h2 id="day-heading" className="mb-4 text-xl font-bold">
        {formatDate(date, i18n.language, { weekday: true })}
      </h2>
      <Message
        title={t('plan.pastTitle')}
        body={t('plan.pastBody')}
        action={
          <Link
            to={`/coach/clients/${clientId}/history?week=${weekStart(date)}`}
            className={buttonClass('secondary')}
          >
            {t('plan.toHistory')}
          </Link>
        }
      />
    </section>
  );
}

function OpenDay({ clientId, date, weekNumber, weeks, day, clients, onCopied }: DayEditorProps) {
  const { t, i18n } = useTranslation();
  const dayOfWeek = weekdayOf(date);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const close = () => setDialog(null);

  const ref = { clientId, weekNumber, dayOfWeek, day };
  const saveDay = useSaveDay(ref);
  const clearDay = useClearDay(clientId);
  const addItem = useAddItem(ref);
  const updateItem = useUpdateItem(clientId);
  const removeItem = useRemoveItem(clientId);
  const reorder = useReorderItems(clientId);

  const items = day?.items ?? [];
  const weekday = formatDate(date, i18n.language, { weekday: true });

  function move(index: number, offset: -1 | 1) {
    const ids = moveItem(items, index, offset).map((item) => item.id);
    reorder.mutate({ dayId: day!.id, ids });
  }

  return (
    <section aria-labelledby="day-heading">
      <header className="mb-4 flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <h2 id="day-heading" className="text-xl font-bold">
            {weekday}
            {day?.title && (
              <>
                {' – '}
                <bdi>{day.title}</bdi>
              </>
            )}
          </h2>
          {weeks > 1 && (
            <p className="text-sm text-stone-600">
              {t('plan.repeatsEvery', { week: weekNumber, weeks })}
            </p>
          )}
          {day?.notes && (
            <p dir="auto" className="mt-1 whitespace-pre-line text-stone-600">
              {day.notes}
            </p>
          )}
        </div>
        <IconButton
          icon="edit"
          label={t('plan.dayDetails')}
          onClick={() => setDialog({ type: 'details' })}
        />
        {day && (
          <>
            {items.length > 0 && (
              <IconButton
                icon="copy"
                label={t('plan.copyDay')}
                onClick={() => setDialog({ type: 'copy' })}
              />
            )}
            <IconButton
              icon="trash"
              label={t('plan.clearDay')}
              onClick={() => setDialog({ type: 'clear' })}
            />
          </>
        )}
      </header>

      {reorder.error && (
        <div className="mb-3">
          <Alert>{t(dbErrorKey(reorder.error))}</Alert>
        </div>
      )}
      {items.length === 0 ? (
        <Message title={t('plan.emptyDayTitle')} body={t('plan.emptyDayBody')} />
      ) : (
        <ol className="space-y-3">
          {items.map((item, index) => (
            <PlanItemCard
              key={item.id}
              item={item}
              isFirst={index === 0}
              isLast={index === items.length - 1}
              isBusy={reorder.isPending}
              onMove={(offset) => move(index, offset)}
              onEdit={() => setDialog({ type: 'edit', item })}
              onRemove={() => setDialog({ type: 'remove', item })}
            />
          ))}
        </ol>
      )}
      <Button className="mt-4 w-full" onClick={() => setDialog({ type: 'add' })}>
        <Icon name="plus" />
        {t('plan.addExercise')}
      </Button>

      {dialog?.type === 'add' && <AddItemDialog onAdd={addItem.mutateAsync} onClose={close} />}
      {dialog?.type === 'edit' && (
        <Dialog title={dialog.item.exercise.name_he} onClose={close}>
          <PrescriptionForm
            initial={dialog.item}
            submitLabel={t('common.save')}
            onSubmit={(prescription) =>
              updateItem.mutateAsync({ ...prescription, id: dialog.item.id })
            }
            onSuccess={close}
          />
        </Dialog>
      )}
      {dialog?.type === 'remove' && (
        <ConfirmDialog
          title={t('plan.removeTitle', { name: dialog.item.exercise.name_he })}
          body={t('plan.removeBody')}
          confirmLabel={t('common.remove')}
          onConfirm={() => removeItem.mutateAsync(dialog.item.id)}
          onClose={close}
        />
      )}
      {dialog?.type === 'details' && (
        <DayDetailsDialog initial={day} onSave={saveDay.mutateAsync} onClose={close} />
      )}
      {day && dialog?.type === 'clear' && (
        <ConfirmDialog
          title={t('plan.clearTitle', { day: weekday })}
          body={t('plan.clearBody')}
          confirmLabel={t('plan.clearDay')}
          onConfirm={() => clearDay.mutateAsync(day.id)}
          onClose={close}
        />
      )}
      {day && dialog?.type === 'copy' && (
        <CopyDayDialog
          source={day}
          clients={clients}
          onClose={close}
          onCopied={(target) => {
            close();
            onCopied(target);
          }}
        />
      )}
    </section>
  );
}
