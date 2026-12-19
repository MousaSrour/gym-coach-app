import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database.types';
import type { CoachDetails } from '@/types/models';

type Row = Database['public']['Functions']['admin_people']['Returns'][number];

/** A coach or a client, with a summary of their activity. */
export type Person = Omit<Row, 'coach_id' | 'last_workout_on'> & {
  // The generated types don't know that these can be empty.
  coach_id: string | null;
  last_workout_on: string | null;
};

const PEOPLE_KEY = ['admin-people'];

async function fetchPeople(): Promise<Person[]> {
  const { data } = await supabase.rpc('admin_people').throwOnError();
  return data;
}

export const usePeople = () => useQuery({ queryKey: PEOPLE_KEY, queryFn: fetchPeople });

function usePeopleMutation<Input>(mutationFn: (input: Input) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: PEOPLE_KEY }),
  });
}

export const useSetActive = () =>
  usePeopleMutation(async ({ id, isActive }: { id: string; isActive: boolean }) => {
    await supabase.rpc('admin_set_active', { p_user_id: id, p_is_active: isActive }).throwOnError();
  });

export const useApproveCoach = () =>
  usePeopleMutation(async (coachId: string) => {
    await supabase.rpc('admin_approve_coach', { p_coach_id: coachId }).throwOnError();
  });

/** Deletes a waiting coach's account and everything they filled in. */
export const useDeclineCoach = () =>
  usePeopleMutation(async (coachId: string) => {
    await supabase.rpc('admin_decline_coach', { p_coach_id: coachId }).throwOnError();
  });

async function fetchCoachDetails(): Promise<CoachDetails[]> {
  const { data } = await supabase.from('coach_details').select('*').throwOnError();
  return data;
}

/** What coaches wrote about themselves when they joined. */
export const useCoachDetails = () =>
  useQuery({ queryKey: [...PEOPLE_KEY, 'coach-details'], queryFn: fetchCoachDetails });

export const useMoveClient = () =>
  usePeopleMutation(async ({ clientId, coachId }: { clientId: string; coachId: string }) => {
    await supabase
      .rpc('admin_move_client', { p_client_id: clientId, p_coach_id: coachId })
      .throwOnError();
  });
