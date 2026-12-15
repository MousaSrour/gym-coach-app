import { useProfile } from '@/features/auth/authContext';
import { useLogSet, useSetLogs } from '@/features/logs/api';
import { usePlan } from '@/features/plans/api';
import { useToday } from '@/lib/useToday';
import { visibleRange } from './workouts';

/** The logged-in client's plan together with the sets ticked in the last two weeks. */
export function useWorkouts() {
  const { id } = useProfile();
  const today = useToday();
  const range = visibleRange(today);
  const plan = usePlan(id);
  const logs = useSetLogs(id, range);
  const logSet = useLogSet(id, range);

  return {
    today,
    range,
    logSet,
    // Data that is already on screen stays there when a later refresh fails.
    data: plan.data && logs.data ? { days: plan.data, logs: logs.data } : undefined,
    error: plan.error ?? logs.error,
    retry: () => Promise.all([plan.refetch(), logs.refetch()]),
  };
}
