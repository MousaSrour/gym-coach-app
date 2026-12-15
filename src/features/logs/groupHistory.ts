import type { WorkoutLog } from '@/types/models';

export interface ExerciseHistory {
  key: string;
  /** Sorted by set number. The first one also tells what was planned. */
  sets: [WorkoutLog, ...WorkoutLog[]];
}

export interface DayHistory {
  date: string;
  title: string;
  exercises: ExerciseHistory[];
}

/** Groups logged sets by day (newest first) and then by exercise, in the order they were done. */
export function groupHistory(logs: WorkoutLog[]): DayHistory[] {
  const days = new Map<string, Map<string, ExerciseHistory>>();
  for (const log of logs) {
    const day = days.get(log.performed_on) ?? new Map<string, ExerciseHistory>();
    days.set(log.performed_on, day);
    // The plan row is gone when the coach removed the exercise from the plan.
    const key = log.plan_exercise_id ?? log.exercise_name_he;
    const exercise = day.get(key);
    if (exercise) exercise.sets.push(log);
    else day.set(key, { key, sets: [log] });
  }

  return [...days.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, byExercise]) => {
      const exercises = [...byExercise.values()];
      for (const { sets } of exercises) sets.sort((a, b) => a.set_number - b.set_number);
      return { date, title: exercises[0]?.sets[0].day_title ?? '', exercises };
    });
}
