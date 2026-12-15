import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Message } from '@/components/Message';
import { SelectField, TextField } from '@/components/TextField';
import type { Equipment, Exercise, MuscleGroup } from '@/types/models';
import {
  DIFFICULTIES,
  EQUIPMENT,
  filterExercises,
  groupExercises,
  MUSCLE_GROUPS,
  type ExerciseFilter,
} from './filterExercises';

interface ExerciseListProps {
  exercises: Exercise[];
  renderItem: (exercise: Exercise) => ReactNode;
}

/** Searchable list in groups, used by the library and by the plan builder's picker. */
export function ExerciseList({ exercises, renderItem }: ExerciseListProps) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<ExerciseFilter>({
    text: '',
    muscleGroup: '',
    equipment: '',
    difficulty: '',
  });
  const change = (part: Partial<ExerciseFilter>) => setFilter({ ...filter, ...part });
  const visible = filterExercises(exercises, filter);

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label={t('exercises.search')}
          type="search"
          value={filter.text}
          onChange={(event) => change({ text: event.target.value })}
        />
        <SelectField
          label={t('exercises.muscleGroup')}
          value={filter.muscleGroup}
          onChange={(event) => change({ muscleGroup: event.target.value as MuscleGroup | '' })}
        >
          <option value="">{t('exercises.allGroups')}</option>
          {MUSCLE_GROUPS.map((group) => (
            <option key={group} value={group}>
              {t(`muscleGroups.${group}`)}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={t('exercises.equipment')}
          value={filter.equipment}
          onChange={(event) => change({ equipment: event.target.value as Equipment | '' })}
        >
          <option value="">{t('exercises.allGroups')}</option>
          {EQUIPMENT.map((equipment) => (
            <option key={equipment} value={equipment}>
              {t(`equipment.${equipment}`)}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={t('exercises.difficulty')}
          value={filter.difficulty}
          onChange={(event) => change({ difficulty: event.target.value })}
        >
          <option value="">{t('exercises.allGroups')}</option>
          {DIFFICULTIES.map((level) => (
            <option key={level} value={level}>
              {t(`exercises.difficultyLevels.${level}`)}
            </option>
          ))}
        </SelectField>
      </div>
      <p role="status" className="mt-3 mb-4 text-sm text-stone-600">
        {t('exercises.count', { count: visible.length })}
      </p>
      {visible.length === 0 ? (
        <Message title={t('exercises.noResults')} />
      ) : (
        groupExercises(visible).map(({ muscleGroup, sections }) => (
          <section key={muscleGroup} className="mb-8">
            <h2 className="text-xl font-bold">{t(`muscleGroups.${muscleGroup}`)}</h2>
            {sections.map((section) => (
              <div key={section.equipment} className="mt-3">
                <h3 className="mb-2 font-medium text-stone-600">
                  {t(`equipment.${section.equipment}`)}
                </h3>
                <ul className="space-y-2">
                  {section.exercises.map((exercise) => (
                    <li key={exercise.id}>{renderItem(exercise)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ))
      )}
    </>
  );
}
