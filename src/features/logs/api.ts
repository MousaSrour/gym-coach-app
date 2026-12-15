import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { WorkoutLog } from '@/types/models';

/** First and last date, both included. */
export interface DateRange {
  from: string;
  to: string;
}

/** What the client really did. Null means the set was ticked without details. */
export type SetResult = Pick<WorkoutLog, 'reps_done' | 'duration_done' | 'weight_done'>;

/** Identifies one set of one planned exercise on one date. */
export interface SetRef {
  plan_exercise_id: string;
  performed_on: string;
  set_number: number;
}

export type SetLog = SetResult &
  Pick<WorkoutLog, 'plan_exercise_id' | 'performed_on' | 'set_number'>;

/** Everything a client did, including exercises that have since left the plan. */
export const useClientHistory = (clientId: string, { from, to }: DateRange) =>
  useQuery({
    queryKey: ['history', clientId, from, to],
    queryFn: async (): Promise<WorkoutLog[]> => {
      const { data } = await supabase
        .from('workout_logs')
        .select('*')
        .eq('client_id', clientId)
        .gte('performed_on', from)
        .lte('performed_on', to)
        .order('performed_on')
        .order('completed_at')
        .throwOnError();
      return data;
    },
  });

const setLogsKey = (clientId: string, { from, to }: DateRange) => ['set-logs', clientId, from, to];

/** The client's own ticked sets. */
export const useSetLogs = (clientId: string, range: DateRange) =>
  useQuery({
    queryKey: setLogsKey(clientId, range),
    queryFn: async (): Promise<SetLog[]> => {
      const { data } = await supabase
        .from('workout_logs')
        .select('plan_exercise_id, performed_on, set_number, reps_done, duration_done, weight_done')
        .eq('client_id', clientId)
        .gte('performed_on', range.from)
        .lte('performed_on', range.to)
        .throwOnError();
      return data;
    },
  });

export const isSameSet = (log: SetLog, set: SetRef) =>
  log.plan_exercise_id === set.plan_exercise_id &&
  log.performed_on === set.performed_on &&
  log.set_number === set.set_number;

/** Replaces the log of one set, or removes it when `log` is undefined. */
const withSet = (logs: SetLog[], set: SetRef, log: SetLog | undefined) => [
  ...logs.filter((other) => !isSameSet(other, set)),
  ...(log ? [log] : []),
];

/**
 * Saves a set, or unticks it when `result` is null. The screen changes right
 * away; if saving fails, only this set goes back to what it was.
 */
export function useLogSet(clientId: string, range: DateRange) {
  const queryClient = useQueryClient();
  const queryKey = setLogsKey(clientId, range);
  const mutationKey = ['log-set'];

  return useMutation({
    mutationKey,
    // One at a time, so a quick tick and untick reach the server in order.
    scope: { id: 'log-set' },
    mutationFn: async ({ set, result }: { set: SetRef; result: SetResult | null }) => {
      if (result) {
        await supabase
          .rpc('log_set', {
            p_plan_exercise_id: set.plan_exercise_id,
            p_performed_on: set.performed_on,
            p_set_number: set.set_number,
            p_reps_done: result.reps_done ?? undefined,
            p_duration_done: result.duration_done ?? undefined,
            p_weight_done: result.weight_done ?? undefined,
          })
          .throwOnError();
      } else {
        await supabase
          .from('workout_logs')
          .delete()
          .eq('client_id', clientId)
          .eq('plan_exercise_id', set.plan_exercise_id)
          .eq('performed_on', set.performed_on)
          .eq('set_number', set.set_number)
          .throwOnError();
      }
    },
    onMutate: async ({ set, result }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient
        .getQueryData<SetLog[]>(queryKey)
        ?.find((log) => isSameSet(log, set));
      queryClient.setQueryData<SetLog[]>(
        queryKey,
        (logs) => logs && withSet(logs, set, result ? { ...set, ...result } : undefined),
      );
      return { previous };
    },
    onError: (_error, { set }, context) => {
      queryClient.setQueryData<SetLog[]>(
        queryKey,
        (logs) => logs && withSet(logs, set, context?.previous),
      );
      // The coach may have just changed the plan.
      void queryClient.invalidateQueries({ queryKey: ['plan', clientId] });
    },
    onSettled: () => {
      // Reload once the last of several quick ticks is saved.
      if (queryClient.isMutating({ mutationKey }) === 1) {
        void queryClient.invalidateQueries({ queryKey });
      }
    },
  });
}
