import { AuthApiError } from '@supabase/supabase-js';
import { screen } from '@testing-library/react';
import type userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { backend, resetBackend, signIn, supabase } from '@/test/fakeSupabase';
import { renderApp } from '@/test/renderApp';
import type { Profile } from '@/types/models';

vi.mock('@/lib/supabase', () => import('@/test/fakeSupabase'));

const waiting = {
  id: 'coach-1',
  role: 'coach',
  full_name: 'Shir',
  coach_id: null,
  is_active: true,
  locale: 'en',
  awaiting_approval: true,
} as Profile;

beforeEach(resetBackend);

type User = ReturnType<typeof userEvent.setup>;
const next = (user: User) => user.click(screen.getByRole('button', { name: 'Continue' }));

async function reachPayment(user: User) {
  await user.click(await screen.findByRole('radio', { name: /Studio/ }));
  await next(user);
  await user.type(screen.getByLabelText('Full name'), 'Shir');
  await user.type(screen.getByLabelText('Email'), 'shir@example.com');
  await user.type(screen.getByLabelText('Password'), 'secret-12');
  await user.type(screen.getByLabelText('Phone'), '050-555-0100');
  await user.type(screen.getByLabelText('Certification'), 'Wingate');
  await next(user);
}

describe('a coach signing up without an invite', () => {
  it('finds the page from the login page', async () => {
    const { user, router } = renderApp('/login');
    await user.click(await screen.findByRole('link', { name: /Are you a coach/ }));
    expect(router.state.location.pathname).toBe('/coach-signup');
    expect(screen.getByRole('radio', { name: /Start.*5 clients.*₪59/ })).toBeInTheDocument();
  });

  it('chooses a plan, fills in details and waits for approval', async () => {
    supabase.auth.signUp.mockImplementationOnce(() => {
      signIn(waiting);
      return Promise.resolve({ data: { session: backend.session }, error: null });
    });
    const { user } = renderApp('/coach-signup');
    await reachPayment(user);
    expect(screen.getByRole('region', { name: 'Your plan' })).toHaveTextContent(/Studio.*₪199/);
    await user.click(screen.getByRole('button', { name: 'Finish sign-up' }));
    expect(await screen.findByText('Your account is waiting for approval')).toBeInTheDocument();
    expect(supabase.auth.signUp).toHaveBeenLastCalledWith({
      email: 'shir@example.com',
      password: 'secret-12',
      options: {
        data: {
          plan: 'studio',
          full_name: 'Shir',
          locale: 'en',
          phone: '050-555-0100',
          certification: 'Wingate',
          certification_number: '',
          gym: '',
          city: '',
          bio: '',
        },
      },
    });
  });

  it('never accepts card details and says that nothing is charged', async () => {
    const { user } = renderApp('/coach-signup');
    await reachPayment(user);
    expect(screen.getByRole('note')).toHaveTextContent(/won't be charged/);
    expect(screen.getByLabelText('Card number')).toBeDisabled();
    expect(screen.getByLabelText('Expiry date')).toBeDisabled();
    expect(screen.getByLabelText('Security code')).toBeDisabled();
    await user.click(screen.getByRole('radio', { name: 'Bit' }));
    expect(screen.queryByLabelText('Card number')).not.toBeInTheDocument();
  });

  it('checks the details, and keeps them when going back', async () => {
    const { user } = renderApp('/coach-signup');
    await user.click(await screen.findByRole('button', { name: 'Continue' }));
    await next(user);
    expect(screen.getByLabelText('Full name')).toBeInvalid();
    expect(screen.getByLabelText('Certification')).toBeInvalid();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    await reachPayment(user);
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByLabelText('Email')).toHaveValue('shir@example.com');
    expect(screen.getByLabelText('Phone')).toHaveValue('050-555-0100');
  });

  it('explains when the email already has an account', async () => {
    supabase.auth.signUp.mockResolvedValueOnce({
      data: { session: null },
      error: new AuthApiError('User already registered', 422, 'user_already_exists'),
    });
    const { user } = renderApp('/coach-signup');
    await reachPayment(user);
    await user.click(screen.getByRole('button', { name: 'Finish sign-up' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});

describe('a coach with an invite', () => {
  it('joins for free, without plans or payment', async () => {
    backend.invite = { coach_name: 'Admin', client_name: 'Shir', role: 'coach' };
    renderApp('/join/abc');
    expect(await screen.findByText(/This invite is free/)).toBeInTheDocument();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
  });
});

describe('the admin', () => {
  it('sees which plan each coach chose', async () => {
    signIn({ ...waiting, id: 'me', role: 'admin', awaiting_approval: false });
    const person = (id: string, name: string, isWaiting: boolean) =>
      ({
        id,
        role: 'coach',
        full_name: name,
        email: `${id}@example.com`,
        coach_id: null,
        is_active: true,
        created_at: '2026-01-01T00:00:00Z',
        training_days: 0,
        last_workout_on: null,
        workouts_in_week: 0,
        has_details: false,
        awaiting_approval: isWaiting,
      }) as unknown as (typeof backend.people)[number];
    backend.people = [person('new', 'New coach', true), person('old', 'Pilot coach', false)];
    backend.tables.coach_details = [
      { coach_id: 'new', plan: 'studio', phone: '050' },
      { coach_id: 'old', plan: 'pilot', phone: '050' },
    ];
    renderApp('/admin/coaches');
    expect(await screen.findByRole('listitem', { name: 'New coach' })).toHaveTextContent(
      /Plan: Studio/,
    );
    expect(await screen.findByText('Plan: Free pilot')).toBeInTheDocument();
  });
});
