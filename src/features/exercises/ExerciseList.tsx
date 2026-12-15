import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Message } from '@/components/Message';
import { SelectField, TextField } from '@/components/TextField';
import type { Exercise, MuscleGroup } from '@/types/models';
import { filterExercises, MUSCLE_GROUPS } from './filterExercises';

interface ExerciseListProps {
  exercises: Exercise[];
  renderItem: (exercise: Exercise) => ReactNode;
}

/** Searchable list, used by the library and by the plan builder's picker. */
export function ExerciseList({ exercises, renderItem }: ExerciseListProps) {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | ''>('');
  const visible = filterExercises(exercises, { text, muscleGroup });

  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-3">
        <TextField
          label={t('exercises.search')}
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <SelectField
          label={t('exercises.muscleGroup')}
          value={muscleGroup}
          onChange={(event) => setMuscleGroup(event.target.value as MuscleGroup | '')}
        >
          <option value="">{t('exercises.allGroups')}</option>
          {MUSCLE_GROUPS.map((group) => (
            <option key={group} value={group}>
              {t(`muscleGroups.${group}`)}
            </option>
          ))}
        </SelectField>
      </div>
      {visible.length === 0 ? (
        <Message title={t('exercises.noResults')} />
      ) : (
        <ul className="space-y-2">
          {visible.map((exercise) => (
            <li key={exercise.id}>{renderItem(exercise)}</li>
          ))}
        </ul>
      )}
    </>
  );
}
