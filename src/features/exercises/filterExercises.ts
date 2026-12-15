import type { Exercise, MuscleGroup } from '@/types/models';

export const MUSCLE_GROUPS = [
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'legs',
  'glutes',
  'core',
  'cardio',
  'full_body',
  'other',
] as const satisfies MuscleGroup[];

export interface ExerciseFilter {
  text: string;
  muscleGroup: MuscleGroup | '';
}

type Filterable = Pick<Exercise, 'name_he' | 'name_en' | 'muscle_group'>;

/** Every word has to appear in the Hebrew or the English name, in any order. */
export function filterExercises<T extends Filterable>(
  exercises: T[],
  { text, muscleGroup }: ExerciseFilter,
): T[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return exercises.filter((exercise) => {
    if (muscleGroup && exercise.muscle_group !== muscleGroup) return false;
    const names = `${exercise.name_he} ${exercise.name_en ?? ''}`.toLowerCase();
    return words.every((word) => names.includes(word));
  });
}
