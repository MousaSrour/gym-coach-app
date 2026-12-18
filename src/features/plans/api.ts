import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { CLIENT_STATUS_KEY } from '@/features/details/api';
import type { PlanSchedule } from '@/lib/planWeeks';
import { supabase } from '@/lib/supabase';
import type { Exercise, PlanDay, PlanExercise, Profile } from '@/types/models';
import type { Prescription } from './prescription';

export interface PlanItem extends PlanExercise {
  exercise: Pick<
    Exercise,
    | 'id'
    | 'name_he'
    | 'name_en'
    | 'muscle_group'
    | 'equipment'
    | 'difficulty'
    | 'animation'
    | 'video_url'
    | 'description'
  >;
  /** The coach who added it to the plan, also after the client moved to another coach. */
  added_by_coach: Pick<Profile, 'id' | 'full_name'> | null;
}

export interface PlanDayWithItems extends PlanDay {
  items: PlanItem[];
}

async function fetchPlan(clientId: string): Promise<PlanDayWithItems[]> {
  const { data } = await supabase
    .from('plan_days')
    .select(
      `*, items:plan_exercises(
        *, exercise:exercises!plan_exercises_exercise_id_fkey(
          id, name_he, name_en, muscle_group, equipment, difficulty, animation, video_url,
          description
        ),
        added_by_coach:profiles!plan_exercises_added_by_fkey(id, full_name)
      )`,
    )
    .eq('client_id', clientId)
    .order('week_number')
    .order('day_of_week')
    .order('position', { referencedTable: 'items' })
    .throwOnError();
  return data;
}

export const usePlan = (clientId: string) =>
  useQuery({ queryKey: ['plan', clientId], queryFn: () => fetchPlan(clientId) });

async function fetchSchedule(clientId: string): Promise<PlanSchedule> {
  const { data } = await supabase
    .from('profiles')
    .select('plan_weeks, plan_starts_on')
    .eq('id', clientId)
    .single()
    .throwOnError();
  return data;
}

/** How many weeks the plan has and when week 1 runs. Read fresh, as the coach may change it. */
export const usePlanSchedule = (clientId: string) =>
  useQuery({ queryKey: ['plan', clientId, 'schedule'], queryFn: () => fetchSchedule(clientId) });

export function useSetPlanWeeks(clientId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ weeks, currentWeek }: { weeks: number; currentWeek: number }) => {
      await supabase
        .rpc('set_plan_weeks', {
          p_client_id: clientId,
          p_weeks: weeks,
          p_current_week: currentWeek,
        })
        .throwOnError();
    },
    onSettled: () =>
      Promise.all([
        refreshPlan(queryClient, clientId),
        queryClient.invalidateQueries({ queryKey: ['clients'] }),
      ]),
  });
}

/** The client list also shows who is still waiting for a plan. */
const refreshPlan = (queryClient: QueryClient, clientId: string) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ['plan', clientId] }),
    queryClient.invalidateQueries({ queryKey: CLIENT_STATUS_KEY }),
  ]);

/** Every change reloads the plan from the server, also after a failure. */
function usePlanMutation<Input, Result>(
  clientId: string,
  mutationFn: (input: Input) => Promise<Result>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => refreshPlan(queryClient, clientId),
  });
}

async function createDay(
  { clientId, weekNumber, dayOfWeek }: Omit<DayRef, 'day'>,
  details: Partial<Pick<PlanDay, 'title' | 'notes'>> = {},
): Promise<string> {
  const { data } = await supabase
    .from('plan_days')
    .insert({ client_id: clientId, week_number: weekNumber, day_of_week: dayOfWeek, ...details })
    .select('id')
    .single()
    .throwOnError();
  return data.id;
}

interface DayRef {
  clientId: string;
  weekNumber: number;
  dayOfWeek: number;
  /** Undefined until something is saved for this day of the plan. */
  day: PlanDayWithItems | undefined;
}

export function useSaveDay({ day, ...ref }: DayRef) {
  return usePlanMutation(ref.clientId, async (details: Pick<PlanDay, 'title' | 'notes'>) => {
    if (day) await supabase.from('plan_days').update(details).eq('id', day.id).throwOnError();
    else await createDay(ref, details);
  });
}

export function useClearDay(clientId: string) {
  return usePlanMutation(clientId, async (dayId: string) => {
    await supabase.from('plan_days').delete().eq('id', dayId).throwOnError();
  });
}

export function useAddItem({ day, ...ref }: DayRef) {
  return usePlanMutation(
    ref.clientId,
    async ({ exerciseId, ...prescription }: Prescription & { exerciseId: string }) => {
      const planDayId = day?.id ?? (await createDay(ref));
      const position = Math.max(-1, ...(day?.items ?? []).map((item) => item.position)) + 1;
      await supabase
        .from('plan_exercises')
        .insert({ ...prescription, plan_day_id: planDayId, exercise_id: exerciseId, position })
        .throwOnError();
    },
  );
}

export function useUpdateItem(clientId: string) {
  return usePlanMutation(
    clientId,
    async ({ id, ...prescription }: Prescription & { id: string }) => {
      await supabase.from('plan_exercises').update(prescription).eq('id', id).throwOnError();
    },
  );
}

export function useRemoveItem(clientId: string) {
  return usePlanMutation(clientId, async (id: string) => {
    await supabase.from('plan_exercises').delete().eq('id', id).throwOnError();
  });
}

export function useReorderItems(clientId: string) {
  return usePlanMutation(clientId, async ({ dayId, ids }: { dayId: string; ids: string[] }) => {
    await supabase
      .rpc('reorder_plan_exercises', { p_plan_day_id: dayId, p_ids: ids })
      .throwOnError();
  });
}

export interface CopyTarget {
  clientId: string;
  weekNumber: number;
  dayOfWeek: number;
  /** Overwrite the target day when it already has exercises. */
  replace: boolean;
}

export function useCopyDay(sourceDayId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ clientId, weekNumber, dayOfWeek, replace }: CopyTarget) => {
      await supabase
        .rpc('copy_plan_day', {
          p_source_day_id: sourceDayId,
          p_target_client_id: clientId,
          p_target_week_number: weekNumber,
          p_target_day_of_week: dayOfWeek,
          p_replace: replace,
        })
        .throwOnError();
    },
    onSuccess: (_result, { clientId }) => refreshPlan(queryClient, clientId),
  });
}
