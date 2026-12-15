import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isStillUsedError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import type { Exercise } from '@/types/models';

export type ExerciseInput = Pick<
  Exercise,
  'name_he' | 'name_en' | 'muscle_group' | 'equipment' | 'difficulty' | 'description' | 'video_url'
>;

async function fetchExercises(): Promise<Exercise[]> {
  const { data } = await supabase
    .from('exercises')
    .select('*')
    .is('archived_at', null)
    .order('name_he')
    .throwOnError();
  return data;
}

async function saveExercise({ id, input }: { id?: string; input: ExerciseInput }): Promise<void> {
  const table = supabase.from('exercises');
  await (id ? table.update(input).eq('id', id) : table.insert(input)).throwOnError();
}

/** Deletes the exercise, or archives it when a client's plan still uses it. */
export async function removeExercise(id: string): Promise<void> {
  try {
    await supabase.from('exercises').delete().eq('id', id).throwOnError();
  } catch (error) {
    if (!isStillUsedError(error)) throw error;
    await supabase
      .from('exercises')
      .update({ archived_at: new Date().toISOString() })
      .eq('id', id)
      .throwOnError();
  }
}

export const useExercises = () => useQuery({ queryKey: ['exercises'], queryFn: fetchExercises });

export function useSaveExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveExercise,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['exercises'] }),
        // Plans show exercise names.
        queryClient.invalidateQueries({ queryKey: ['plan'] }),
      ]),
  });
}

export function useRemoveExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeExercise,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['exercises'] }),
  });
}
