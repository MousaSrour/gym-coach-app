import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { backend, resetBackend, signIn, supabase } from '@/test/fakeSupabase';
import { renderApp } from '@/test/renderApp';
import type { Profile } from '@/types/models';
import type { Person } from './api';

vi.mock('@/lib/supabase', () => import('@/test/fakeSupabase'));

const person = (id: string, name: string, details: Partial<Person> = {}): Person => ({
  id,
  role: 'client',
  full_name: name,
  email: `${id}@gym.test`,
  coach_id: 'dana',
  is_active: true,
  created_at: '2026-01-01T00:00:00Z',
  training_days: 3,
  last_workout_on: '2026-12-14',
  awaiting_approval: false,
  workouts_in_week: 2,
  has_details: true,
  ...details,
});
const coach = (id: string, name: string, isActive = true) =>
  person(id, name, { role: 'coach', coach_id: null, is_active: isActive, training_days: 0 });

const profile = (role: Profile['role']) =>
  ({ id: 'me', role, full_name: 'Me', coach_id: null, is_active: true, locale: 'en' }) as Profile;

beforeEach(() => {
  resetBackend();
  signIn(profile('admin'));
  backend.people = [
    coach('dana', 'Dana'),
    coach('avi', 'Avi'),
    coach('old', 'Former coach', false),
    person('noa', 'Noa'),
    person('yossi', 'Yossi', { workouts_in_week: 0 }),
    person('new', 'Newcomer', { coach_id: 'avi', training_days: 0, workouts_in_week: 0 }),
    person('away', 'Paused person', { is_active: false, workouts_in_week: 0 }),
  ];
});

const card = async (name: string) => within(await screen.findByRole('listitem', { name }));

it('opens on an overview that names the clients who need attention', async () => {
  renderApp('/');
  const heading = await screen.findByRole('heading', { name: 'No workout in the last 7 days (1)' });
  expect(within(heading.parentElement!).getByText('Yossi')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Waiting for a plan (1)' })).toBeInTheDocument();
  expect(screen.getByText('Active coaches').nextSibling).toHaveTextContent('2');
  expect(screen.getByText('Active clients').nextSibling).toHaveTextContent('3');
  expect(screen.queryByText('Paused person')).not.toBeInTheDocument();
});

it.each(['coach', 'client'] as const)('is closed to a %s', async (role) => {
  signIn(profile(role));
  const { router } = renderApp('/admin/clients');
  await vi.waitFor(() => expect(router.state.location.pathname).not.toMatch(/admin/));
});

it('goes from a coach to their clients and narrows them down by name', async () => {
  const { user } = renderApp('/admin/coaches');
  await user.click((await card('Dana')).getByRole('link', { name: 'Show clients' }));
  expect(await card('Noa')).toBeTruthy();
  expect(screen.queryByRole('listitem', { name: 'Newcomer' })).not.toBeInTheDocument();
  await user.type(screen.getByLabelText('Name or email'), 'yos');
  expect(screen.queryByRole('listitem', { name: 'Noa' })).not.toBeInTheDocument();
  expect((await card('Yossi')).getByText('Dana')).toBeInTheDocument();
});

it('moves a client to another active coach', async () => {
  const { user } = renderApp('/admin/clients');
  await user.click((await card('Noa')).getByRole('button', { name: 'Change coach' }));
  const dialog = within(screen.getByRole('dialog'));
  expect(dialog.getAllByRole('option').map((option) => option.textContent)).toEqual(['Avi']);
  await user.click(dialog.getByRole('button', { name: 'Change coach' }));
  expect(supabase.rpc).toHaveBeenCalledWith('admin_move_client', {
    p_client_id: 'noa',
    p_coach_id: 'avi',
  });
  await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});

it('pauses a coach after asking', async () => {
  const { user } = renderApp('/admin/coaches');
  await user.click((await card('Dana')).getByRole('button', { name: 'Pause access' }));
  const dialog = within(screen.getByRole('dialog'));
  expect(dialog.getByText(/Their clients can keep training/)).toBeInTheDocument();
  await user.click(dialog.getByRole('button', { name: 'Pause access' }));
  expect(supabase.rpc).toHaveBeenCalledWith('admin_set_active', {
    p_user_id: 'dana',
    p_is_active: false,
  });
});

it('invites coaches, not clients', async () => {
  const { user } = renderApp('/admin/coaches');
  await user.click(await screen.findByRole('button', { name: 'Invite coach' }));
  expect(screen.getByRole('dialog', { name: 'Invite a coach' })).toBeInTheDocument();
  expect(screen.getByLabelText("Coach's name")).toBeInTheDocument();
});

describe('a coach who waits for approval', () => {
  beforeEach(() => {
    backend.people.push({ ...coach('shir', 'Shir'), awaiting_approval: true });
    backend.tables.coach_details = [{ coach_id: 'shir', plan: 'pro', phone: '050' }];
  });

  it.each([
    ['Approve coach', 'Approve Shir?', 'admin_approve_coach'],
    ['Decline', 'Decline Shir?', 'admin_decline_coach'],
  ])('is handled by "%s" only after a confirmation', async (button, title, action) => {
    const { user } = renderApp('/admin/coaches');
    await user.click((await card('Shir')).getByRole('button', { name: button }));
    expect(supabase.rpc).not.toHaveBeenCalledWith(action, expect.anything());
    const dialog = within(screen.getByRole('dialog', { name: title }));
    backend.people = backend.people.filter(({ id }) => id !== 'shir');
    await user.click(dialog.getByRole('button', { name: button }));
    expect(supabase.rpc).toHaveBeenCalledWith(action, { p_coach_id: 'shir' });
    await vi.waitFor(() =>
      expect(screen.queryByRole('listitem', { name: 'Shir' })).not.toBeInTheDocument(),
    );
  });

  it('stays when the admin cancels declining', async () => {
    const { user } = renderApp('/admin/coaches');
    await user.click((await card('Shir')).getByRole('button', { name: 'Decline' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(await card('Shir')).toBeTruthy();
    expect(supabase.rpc).not.toHaveBeenCalledWith('admin_decline_coach', expect.anything());
  });
});
