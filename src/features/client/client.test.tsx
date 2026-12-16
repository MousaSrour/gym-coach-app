import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { answeredDetails } from '@/test/clientAnswers';
import { backend, resetBackend, signIn, supabase } from '@/test/fakeSupabase';
import { renderApp } from '@/test/renderApp';
import type { Profile } from '@/types/models';

vi.mock('@/lib/supabase', () => import('@/test/fakeSupabase'));

const client = {
  id: 'client-1',
  role: 'client',
  full_name: 'Yossi',
  coach_id: 'coach-1',
  is_active: true,
  locale: 'en',
} as Profile;

const bench = {
  id: 'item-bench',
  position: 0,
  sets: 3,
  reps_min: 8,
  reps_max: 12,
  duration_seconds: null,
  weight_kg: 60,
  rest_seconds: 90,
  notes: 'Slowly on the way down',
  added_by_coach: { id: 'coach-1', full_name: 'Dana' },
  exercise: {
    id: 'bench',
    name_he: 'לחיצת חזה',
    name_en: 'Bench Press',
    muscle_group: 'chest',
    equipment: 'barbell',
    difficulty: 3,
    animation: 'bench-press',
    description: 'Feet on the floor.',
    video_url: 'https://www.youtube.com/watch?v=5WxMW-Fu5KU',
  },
};
const plank = {
  ...bench,
  id: 'item-plank',
  position: 1,
  sets: 2,
  reps_min: null,
  reps_max: null,
  duration_seconds: 45,
  weight_kg: null,
  notes: '',
  exercise: {
    id: 'plank',
    name_he: 'פלאנק',
    name_en: 'Plank',
    muscle_group: 'core',
    equipment: 'bodyweight',
    difficulty: 2,
    animation: null,
    description: '',
    video_url: null,
  },
};
const planDay = (weekday: number, items: object[], title = '') => ({
  id: `day-${weekday}`,
  client_id: client.id,
  day_of_week: weekday,
  title,
  notes: '',
  items,
});

const logs = () => backend.tables.workout_logs ?? [];
const failOnce = () =>
  supabase.rpc.mockReturnValueOnce({
    throwOnError: () => Promise.reject(new TypeError('Failed to fetch')),
  });

beforeEach(() => {
  resetBackend();
  // A Tuesday. Only the date is faked, so waiting still works.
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-15T10:00:00Z') });
  backend.tables = {
    plan_days: [planDay(2, [bench, plank], 'Push day'), planDay(3, [bench])],
    workout_logs: [],
    client_details: [answeredDetails(client.id)],
  };
  signIn(client);
});

afterEach(() => vi.useRealTimers());

describe('today', () => {
  it("shows the plan the coach made for today's weekday", async () => {
    renderApp('/');
    expect(await screen.findByRole('heading', { name: 'Push day' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tuesday, December 15' })).toBeInTheDocument();
    expect(screen.getByText('לחיצת חזה')).toBeInTheDocument();
    expect(screen.getByText(/8–12/)).toBeInTheDocument();
    expect(screen.getByText('Slowly on the way down')).toBeInTheDocument();
    expect(screen.getAllByText('Dana')[0]!.parentElement).toHaveTextContent('Added by Dana');
    expect(screen.getByText('45 sec')).toBeInTheDocument();
    expect(screen.getByText('0 of 5 sets done')).toBeInTheDocument();
  });

  it('says so when nothing is planned', async () => {
    backend.tables.plan_days = [];
    renderApp('/');
    expect(await screen.findByRole('heading', { name: 'Rest day' })).toBeInTheDocument();
  });

  it('offers a retry when the plan cannot be loaded', async () => {
    const working = supabase.from.getMockImplementation()!;
    supabase.from.mockImplementation((table) => {
      if (table === 'plan_days') throw new TypeError('Failed to fetch');
      return working(table);
    });
    const { user } = renderApp('/');
    expect(await screen.findByRole('alert')).toHaveTextContent(/Can't reach the server/);
    supabase.from.mockImplementation(working);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('לחיצת חזה')).toBeInTheDocument();
  });

  it('ticks and unticks a set', async () => {
    const { user } = renderApp('/');
    const sets = await screen.findByRole('group', { name: 'Sets of לחיצת חזה' });
    const second = within(sets).getByRole('button', { name: 'Set 2' });
    await user.click(second);
    expect(await screen.findByText('1 of 5 sets done')).toBeInTheDocument();
    await waitFor(() =>
      expect(logs()).toEqual([
        expect.objectContaining({
          plan_exercise_id: 'item-bench',
          performed_on: '2026-12-15',
          set_number: 2,
          reps_done: null,
        }),
      ]),
    );
    await user.click(within(sets).getByRole('button', { name: 'Set 2' }));
    expect(await screen.findByText('0 of 5 sets done')).toBeInTheDocument();
    await waitFor(() => expect(logs()).toEqual([]));
  });

  it('keeps every one of several quick ticks', async () => {
    const { user } = renderApp('/');
    const sets = await screen.findByRole('group', { name: 'Sets of לחיצת חזה' });
    for (const button of within(sets).getAllByRole('button')) await user.click(button);
    expect(await screen.findByText('3 of 5 sets done')).toBeInTheDocument();
    await waitFor(() => expect(logs()).toHaveLength(3));
    expect(screen.getByText('3 of 5 sets done')).toBeInTheDocument();
  });

  it('takes the tick back and explains when saving fails', async () => {
    const { user } = renderApp('/');
    const sets = await screen.findByRole('group', { name: 'Sets of לחיצת חזה' });
    failOnce();
    await user.click(within(sets).getByRole('button', { name: 'Set 1' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Can't reach the server/);
    expect(screen.getByText('0 of 5 sets done')).toBeInTheDocument();
  });

  it('asks before deleting a set that has numbers', async () => {
    backend.tables.workout_logs = [
      {
        client_id: client.id,
        plan_exercise_id: 'item-bench',
        performed_on: '2026-12-15',
        set_number: 1,
        reps_done: 10,
        duration_done: null,
        weight_done: 62.5,
      },
    ];
    const { user } = renderApp('/');
    const sets = await screen.findByRole('group', { name: 'Sets of לחיצת חזה' });
    await user.click(within(sets).getByRole('button', { name: 'Set 1' }));
    expect(logs()).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(logs()).toEqual([]));
  });
});

describe('exercise page', () => {
  it('shows the video, the explanation and the next exercise', async () => {
    const { user } = renderApp('/');
    await user.click(await screen.findByRole('link', { name: /Bench Press/ }));
    expect(await screen.findByTitle('לחיצת חזה')).toHaveAttribute(
      'src',
      expect.stringContaining('/embed/5WxMW-Fu5KU'),
    );
    expect(screen.getByText('Feet on the floor.')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /Next/ }));
    expect(await screen.findByRole('heading', { name: 'פלאנק' })).toBeInTheDocument();
    expect(screen.getAllByLabelText('Seconds')).toHaveLength(2);
  });

  it('saves the real reps and weight, and later corrections', async () => {
    const { user } = renderApp('/day/2026-12-15/exercise/item-bench');
    const set = within(await screen.findByRole('form', { name: 'Set 1' }));
    await user.type(set.getByLabelText('Reps'), '10');
    await user.type(set.getByLabelText('Weight (kg)'), '62.5');
    expect(logs()).toEqual([]);
    await user.click(set.getByRole('button', { name: 'Set 1 done' }));
    await waitFor(() => expect(logs()[0]).toMatchObject({ reps_done: 10, weight_done: 62.5 }));

    await user.clear(set.getByLabelText('Reps'));
    await user.type(set.getByLabelText('Reps'), '9');
    await user.tab();
    await waitFor(() => expect(logs()[0]).toMatchObject({ reps_done: 9, weight_done: 62.5 }));
    expect(logs()).toHaveLength(1);

    await user.click(set.getByRole('button', { name: 'Set 1 done' }));
    await waitFor(() => expect(logs()).toEqual([]));
  });

  it('refuses impossible numbers', async () => {
    const { user } = renderApp('/day/2026-12-15/exercise/item-bench');
    const set = within(await screen.findByRole('form', { name: 'Set 1' }));
    await user.type(set.getByLabelText('Reps'), '8.5');
    await user.click(set.getByRole('button', { name: 'Set 1 done' }));
    expect(await set.findByText(/whole number/)).toBeInTheDocument();
    expect(logs()).toEqual([]);
  });

  it('handles an exercise that is no longer in the plan', async () => {
    renderApp('/day/2026-12-15/exercise/gone');
    expect(await screen.findByText('This workout is not available')).toBeInTheDocument();
  });
});

describe('week', () => {
  it('lists all seven days from Sunday and opens one', async () => {
    const { user } = renderApp('/week');
    const days = within(await screen.findByRole('list')).getAllByRole('link');
    expect(days.map((day) => day.textContent?.match(/^[A-Z][a-z]+/)?.[0])).toEqual([
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ]);
    expect(days[2]).toHaveTextContent('Push day');
    expect(days[3]).toHaveTextContent('1 exercise');
    await user.click(days[3]!);
    expect(
      await screen.findByRole('heading', { name: 'Wednesday, December 16' }),
    ).toBeInTheDocument();
  });

  it('does not allow ticking a future day', async () => {
    renderApp('/day/2026-12-16');
    expect(await screen.findByText(/once this day arrives/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Set 1' })).toBeDisabled();
  });

  it('allows ticking 7 days back and not more', async () => {
    const { router } = renderApp('/day/2026-12-08');
    expect(await screen.findAllByRole('button', { name: 'Set 1' })).toHaveLength(2);
    screen.getAllByRole('button', { name: 'Set 1' }).forEach((set) => expect(set).toBeEnabled());
    backend.tables.plan_days = [planDay(1, [bench])];
    await router.navigate('/day/2026-12-07');
    expect(await screen.findByRole('heading', { name: 'Monday, December 7' })).toBeInTheDocument();
  });

  it.each(['2026-12-05', '2026-12-20', 'nonsense'])('does not open %s', async (date) => {
    renderApp(`/day/${date}`);
    expect(await screen.findByText('This workout is not available')).toBeInTheDocument();
  });
});
