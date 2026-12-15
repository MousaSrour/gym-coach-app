import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { backend, resetBackend, signIn } from '@/test/fakeSupabase';
import { renderApp } from '@/test/renderApp';
import type { Profile, WorkoutLog } from '@/types/models';
import { groupHistory } from './groupHistory';

vi.mock('@/lib/supabase', () => import('@/test/fakeSupabase'));

const coach = { id: 'coach-1', role: 'coach', full_name: 'Dana', is_active: true } as Profile;
const yossi = {
  ...coach,
  id: 'client-1',
  role: 'client',
  full_name: 'Yossi',
  coach_id: coach.id,
} as Profile;

const log = (details: Partial<WorkoutLog>): WorkoutLog => ({
  id: crypto.randomUUID(),
  client_id: yossi.id,
  plan_exercise_id: 'item-1',
  exercise_id: 'bench',
  performed_on: '2026-12-15',
  completed_at: '2026-12-15T10:00:00Z',
  set_number: 1,
  reps_done: null,
  duration_done: null,
  weight_done: null,
  day_title: 'Push day',
  exercise_name_he: 'לחיצת חזה',
  exercise_name_en: 'Bench Press',
  planned_sets: 3,
  planned_reps_min: 8,
  planned_reps_max: null,
  planned_duration_seconds: null,
  planned_weight_kg: 60,
  ...details,
});

beforeEach(() => {
  resetBackend();
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-15T10:00:00Z') });
  signIn(coach);
});

afterEach(() => vi.useRealTimers());

it('shows the coach what a client completed, week by week', async () => {
  backend.tables = {
    profiles: [{ ...yossi }],
    workout_logs: [
      { ...log({ set_number: 2 }) },
      { ...log({ set_number: 1, reps_done: 10, weight_done: 62.5 }) },
      { ...log({ performed_on: '2026-12-08', exercise_name_he: 'סקוואט' }) },
      { ...log({ client_id: 'someone-else', exercise_name_he: 'מתח' }) },
    ],
  };
  const { user } = renderApp('/coach/clients/client-1');
  await user.click(await screen.findByRole('link', { name: 'Completed workouts' }));

  const day = await screen.findByRole('heading', { name: 'Tuesday, December 15 – Push day' });
  const sets = within(day.closest('section')!);
  expect(sets.getByText('2 of 3')).toBeInTheDocument();
  expect(sets.getByText(/10 reps · 62.5 kg/)).toBeInTheDocument();
  expect(sets.getByText(/no numbers entered/)).toBeInTheDocument();
  expect(screen.queryByText('מתח')).not.toBeInTheDocument();
  expect(screen.queryByText('סקוואט')).not.toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Previous week' }));
  expect(await screen.findByText('סקוואט')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Previous week' }));
  expect(await screen.findByText('No completed sets this week')).toBeInTheDocument();
});

it('groups by day and exercise, also when the plan row is gone', () => {
  const days = groupHistory([
    log({ performed_on: '2026-12-13', plan_exercise_id: null }),
    log({ set_number: 2 }),
    log({ set_number: 1 }),
    log({ plan_exercise_id: 'item-2', exercise_name_he: 'פלאנק' }),
  ]);
  expect(days.map(({ date }) => date)).toEqual(['2026-12-15', '2026-12-13']);
  expect(days[0]!.exercises.map(({ sets }) => sets.map((set) => set.set_number))).toEqual([
    [1, 2],
    [1],
  ]);
});
