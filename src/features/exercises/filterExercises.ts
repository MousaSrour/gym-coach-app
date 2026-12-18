import type { Equipment, Exercise, MuscleGroup } from '@/types/models';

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
  'mobility',
  'other',
] as const satisfies MuscleGroup[];

export const EQUIPMENT = [
  'barbell',
  'dumbbell',
  'machine',
  'cable',
  'bodyweight',
  'band',
  'stability_ball',
  'medicine_ball',
  'kettlebell',
  'trx',
  'bosu',
  'plyo_box',
  'battle_rope',
  'agility',
  'other',
] as const satisfies Equipment[];

export const DIFFICULTIES = [1, 2, 3, 4, 5] as const;

/** An empty string means that everything matches. */
export interface ExerciseFilter {
  text: string;
  muscleGroup: MuscleGroup | '';
  equipment: Equipment | '';
  /** A number from 1 to 5, as it comes from the dropdown. */
  difficulty: string;
}

type Filterable = Pick<
  Exercise,
  'name_he' | 'name_en' | 'muscle_group' | 'equipment' | 'difficulty'
>;

/** Every word has to appear in the Hebrew or the English name, in any order. */
export function filterExercises<T extends Filterable>(
  exercises: T[],
  { text, muscleGroup, equipment, difficulty }: ExerciseFilter,
): T[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return exercises.filter((exercise) => {
    if (muscleGroup && exercise.muscle_group !== muscleGroup) return false;
    if (equipment && exercise.equipment !== equipment) return false;
    if (difficulty && exercise.difficulty !== Number(difficulty)) return false;
    const names = `${exercise.name_he} ${exercise.name_en ?? ''}`.toLowerCase();
    return words.every((word) => names.includes(word));
  });
}

/** By body part, then by equipment, easy ones first. Leaves out empty groups. */
export function groupExercises<T extends Filterable>(exercises: T[]) {
  const sorted = exercises.toSorted((a, b) => a.difficulty - b.difficulty);
  return MUSCLE_GROUPS.map((muscleGroup) => ({
    muscleGroup,
    sections: EQUIPMENT.map((equipment) => ({
      equipment,
      exercises: sorted.filter(
        (exercise) => exercise.muscle_group === muscleGroup && exercise.equipment === equipment,
      ),
    })).filter((section) => section.exercises.length > 0),
  })).filter((group) => group.sections.length > 0);
}
