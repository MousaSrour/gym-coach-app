import { AuthApiError } from '@supabase/supabase-js';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { finishedSignIn } from '@/test/clientAnswers';
import { backend, resetBackend, signIn, supabase } from '@/test/fakeSupabase';
import { renderApp } from '@/test/renderApp';
import type { Profile } from '@/types/models';

vi.mock('@/lib/supabase', () => import('@/test/fakeSupabase'));

const client: Profile = {
  id: 'client-1',
  role: 'client',
  full_name: 'Mousa',
  coach_id: 'coach-1',
  is_active: true,
  locale: 'en',
  created_at: '2026-01-01T00:00:00Z',
  awaiting_approval: false,
  plan_weeks: 1,
  plan_starts_on: '2026-12-13',
};
const coach: Profile = {
  ...client,
  id: 'coach-1',
  role: 'coach',
  full_name: 'Dana',
  coach_id: null,
};

beforeEach(() => {
  resetBackend();
  backend.tables = finishedSignIn(client.id);
});

describe('role-based routing', () => {
  it.each(['/coach/clients', '/coach/exercises'])(
    'shows the name of the coach on %s',
    async (path) => {
      signIn(coach);
      renderApp(path);
      expect(await screen.findByText('Coach: Dana')).toBeInTheDocument();
    },
  );

  it.each(['/', '/coach'])('sends a visitor from %s to the login page', async (path) => {
    const { router } = renderApp(path);
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/login');
  });

  it.each([
    { profile: client, from: '/coach', to: '/', greeting: 'Hello, Mousa' },
    { profile: coach, from: '/', to: '/coach/clients', greeting: 'No clients yet' },
    { profile: coach, from: '/login', to: '/coach/clients', greeting: 'No clients yet' },
  ])('sends a $profile.role from $from to $to', async ({ profile, from, to, greeting }) => {
    signIn(profile);
    const { router } = renderApp(from);
    expect(await screen.findByText(greeting)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(to);
  });

  it('blocks a deactivated client and lets them log out', async () => {
    signIn({ ...client, is_active: false });
    const { user } = renderApp('/');
    expect(await screen.findByText('Your account is paused')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'fitnamo.comp@gmail.com' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Log out' }));
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });

  it('offers a retry when the profile cannot be loaded', async () => {
    signIn(client);
    backend.profile = null;
    const { user } = renderApp('/');
    const retry = await screen.findByRole('button', { name: 'Try again' });
    backend.profile = client;
    await user.click(retry);
    expect(await screen.findByText('Hello, Mousa')).toBeInTheDocument();
  });
});

describe('login', () => {
  it('validates before calling the server', async () => {
    const { user } = renderApp('/login');
    await user.type(await screen.findByLabelText('Email'), 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('This field is required')).toBeInTheDocument();
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it('explains wrong credentials, then logs in', async () => {
    supabase.auth.signInWithPassword.mockResolvedValueOnce({
      error: new AuthApiError('Invalid login credentials', 400, 'invalid_credentials'),
    });
    const { user } = renderApp('/login');
    await user.type(await screen.findByLabelText('Email'), ' mousa@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret-1');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password');

    supabase.auth.signInWithPassword.mockImplementationOnce(() => {
      signIn(client);
      return Promise.resolve({ error: null });
    });
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByText('Hello, Mousa')).toBeInTheDocument();
    expect(supabase.auth.signInWithPassword).toHaveBeenLastCalledWith({
      email: 'mousa@example.com',
      password: 'secret-1',
      options: {},
    });
  });
});

describe('joining with an invite', () => {
  beforeEach(() => {
    backend.invite = { coach_name: 'Dana', client_name: 'Mousa', role: 'client' };
  });

  async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>) {
    await user.type(await screen.findByLabelText('Email'), 'mousa@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret-12');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
  }

  it('creates the account and opens the client home page', async () => {
    supabase.auth.signUp.mockImplementationOnce(() => {
      signIn(client);
      return Promise.resolve({ data: { session: backend.session }, error: null });
    });
    const { router, user } = renderApp('/join/abc');
    expect(await screen.findByText(/Dana invited you/)).toBeInTheDocument();
    await fillAndSubmit(user);
    expect(await screen.findByText('Hello, Mousa')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: 'mousa@example.com',
      password: 'secret-12',
      options: { data: { full_name: 'Mousa', invite_code: 'abc', locale: 'en' } },
    });
  });

  it('explains when the invite was used in the meantime', async () => {
    supabase.auth.signUp.mockResolvedValueOnce({
      data: { session: null },
      error: new AuthApiError('Database error saving new user', 500, 'unexpected_failure'),
    });
    const { user } = renderApp('/join/abc');
    await fillAndSubmit(user);
    expect(await screen.findByRole('alert')).toHaveTextContent(/invite may have just expired/);
  });

  it('rejects an unknown code without showing a form', async () => {
    backend.invite = null;
    renderApp('/join/nope');
    expect(await screen.findByText("This invite isn't valid")).toBeInTheDocument();
    expect(screen.queryByLabelText('Email')).not.toBeInTheDocument();
  });

  it('asks somebody who is signed in to log out first', async () => {
    signIn(coach);
    const { user } = renderApp('/join/abc');
    expect(await screen.findByText(/already logged in/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Log out' }));
    expect(await screen.findByLabelText('Email')).toBeInTheDocument();
  });
});

describe('reset password', () => {
  it('says the link expired when it did not sign the user in', async () => {
    renderApp('/reset-password');
    expect(await screen.findByText('This link has expired')).toBeInTheDocument();
  });

  it('saves the new password and opens the app', async () => {
    signIn(client);
    supabase.auth.updateUser.mockResolvedValueOnce({ error: null });
    const { user } = renderApp('/reset-password');
    await user.type(await screen.findByLabelText('New password'), 'brand-new-1');
    await user.click(screen.getByRole('button', { name: 'Save password' }));
    expect(await screen.findByText('Hello, Mousa')).toBeInTheDocument();
  });
});

describe('language', () => {
  it('switches text and direction, and remembers the choice', async () => {
    const { user } = renderApp('/login');
    await user.selectOptions(await screen.findByLabelText('Language'), 'he');
    expect(await screen.findByRole('heading', { name: 'התחברות' })).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('dir', 'rtl');
    expect(localStorage.getItem('language')).toBe('he');
  });

  it('follows the profile on a new device', async () => {
    signIn({ ...client, locale: 'he' });
    renderApp('/');
    await waitFor(() => expect(document.documentElement).toHaveAttribute('lang', 'he'));
  });
});
