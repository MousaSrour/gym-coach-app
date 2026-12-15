import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/Button';
import { buttonClass } from '@/components/buttonClass';
import { Dialog } from '@/components/Dialog';
import { LoadError } from '@/components/LoadError';
import { Message } from '@/components/Message';
import { Spinner } from '@/components/Spinner';
import { useExercises } from '@/features/exercises/api';
import { ExerciseList } from '@/features/exercises/ExerciseList';
import { ExerciseSummary } from '@/features/exercises/ExerciseSummary';
import type { Exercise } from '@/types/models';
import type { Prescription } from './prescription';
import { PrescriptionForm } from './PrescriptionForm';

interface AddItemDialogProps {
  onAdd: (input: Prescription & { exerciseId: string }) => Promise<unknown>;
  onClose: () => void;
}

/** Step 1: pick an exercise. Step 2: set the sets, reps and so on. */
export function AddItemDialog({ onAdd, onClose }: AddItemDialogProps) {
  const { t } = useTranslation();
  const exercises = useExercises();
  const [picked, setPicked] = useState<Exercise | null>(null);

  return (
    <Dialog title={t('plan.addExercise')} onClose={onClose}>
      {picked ? (
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <ExerciseSummary exercise={picked} />
            <Button variant="secondary" onClick={() => setPicked(null)}>
              {t('plan.changeExercise')}
            </Button>
          </div>
          <PrescriptionForm
            submitLabel={t('plan.addToDay')}
            onSubmit={(prescription) => onAdd({ ...prescription, exerciseId: picked.id })}
            onSuccess={onClose}
          />
        </div>
      ) : exercises.isPending ? (
        <Spinner />
      ) : exercises.isError ? (
        <LoadError error={exercises.error} onRetry={exercises.refetch} />
      ) : exercises.data.length === 0 ? (
        <Message
          title={t('exercises.emptyTitle')}
          body={t('exercises.emptyBody')}
          action={
            <Link to="/coach/exercises" className={buttonClass()}>
              {t('nav.exercises')}
            </Link>
          }
        />
      ) : (
        <ExerciseList
          exercises={exercises.data}
          renderItem={(exercise) => (
            <button
              type="button"
              onClick={() => setPicked(exercise)}
              className="flex w-full rounded-xl border border-stone-200 p-2 outline-brand-700 hover:bg-stone-100 focus-visible:outline-2"
            >
              <ExerciseSummary exercise={exercise} />
            </button>
          )}
        />
      )}
    </Dialog>
  );
}
