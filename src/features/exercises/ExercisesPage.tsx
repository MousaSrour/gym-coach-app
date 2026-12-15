import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Icon } from '@/components/Icon';
import { IconButton } from '@/components/IconButton';
import { LoadError } from '@/components/LoadError';
import { Message } from '@/components/Message';
import { PageHeader } from '@/components/PageHeader';
import { Spinner } from '@/components/Spinner';
import type { Exercise } from '@/types/models';
import { useExercises, useRemoveExercise } from './api';
import { ExerciseDialog } from './ExerciseDialog';
import { ExerciseList } from './ExerciseList';
import { ExerciseSummary } from './ExerciseSummary';

type OpenDialog =
  | { type: 'create' }
  | { type: 'edit'; exercise: Exercise }
  | { type: 'remove'; exercise: Exercise };

export function ExercisesPage() {
  const { t } = useTranslation();
  const exercises = useExercises();
  const remove = useRemoveExercise();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const close = () => setDialog(null);

  return (
    <>
      <PageHeader
        title={t('exercises.title')}
        action={
          <Button onClick={() => setDialog({ type: 'create' })}>
            <Icon name="plus" />
            {t('exercises.add')}
          </Button>
        }
      />
      {exercises.isPending ? (
        <Spinner />
      ) : exercises.isError ? (
        <LoadError error={exercises.error} onRetry={exercises.refetch} />
      ) : exercises.data.length === 0 ? (
        <Message title={t('exercises.emptyTitle')} body={t('exercises.emptyBody')} />
      ) : (
        <ExerciseList
          exercises={exercises.data}
          renderItem={(exercise) => (
            <div className="flex items-center gap-1 rounded-xl border border-stone-200 bg-white p-2">
              <button
                type="button"
                onClick={() => setDialog({ type: 'edit', exercise })}
                className="flex min-w-0 flex-1 rounded-lg outline-brand-700 focus-visible:outline-2"
              >
                <ExerciseSummary exercise={exercise} />
              </button>
              <IconButton
                icon="trash"
                label={t('exercises.removeNamed', { name: exercise.name_he })}
                onClick={() => setDialog({ type: 'remove', exercise })}
              />
            </div>
          )}
        />
      )}

      {dialog?.type === 'create' && <ExerciseDialog onClose={close} />}
      {dialog?.type === 'edit' && <ExerciseDialog exercise={dialog.exercise} onClose={close} />}
      {dialog?.type === 'remove' && (
        <ConfirmDialog
          title={t('exercises.removeTitle', { name: dialog.exercise.name_he })}
          body={t('exercises.removeBody')}
          confirmLabel={t('common.delete')}
          onConfirm={() => remove.mutateAsync(dialog.exercise.id)}
          onClose={close}
        />
      )}
    </>
  );
}
