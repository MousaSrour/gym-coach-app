import { AuthApiError } from '@supabase/supabase-js';
import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { backend, resetBackend, signIn, supabase } from '@/test/fakeSupabase';
import { renderApp } from '@/test/renderApp';
import type { Profile } from '@/types/models';

vi.mock('@/lib/supabase', () => import('@/test/fakeSupabase'));

const profile = (role: Profile['role']) =>
  ({ id: 'me', role, full_name: 'Me', coach_id: null, is_active: true, locale: 'en' }) as Profile;
const { mfa } = supabase.auth;

beforeEach(() => {
  resetBackend();
  signIn(profile('admin'));
  backend.level = 'aal1';
  sessionStorage.clear();
});

describe('an admin who logged in with only a password', () => {
  it('enters the code from the phone before seeing anything', async () => {
    backend.factors = [{ id: 'phone', status: 'verified' }];
    mfa.challengeAndVerify.mockResolvedValueOnce({
      error: new AuthApiError('Invalid TOTP code entered', 422, 'mfa_verification_failed'),
    });
    const { user } = renderApp('/admin/coaches');
    const code = await screen.findByLabelText('6-digit code');
    expect(screen.queryByRole('link', { name: 'Coaches' })).not.toBeInTheDocument();
    expect(supabase.rpc).not.toHaveBeenCalled();

    await user.type(code, '12');
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(screen.getByText('Enter the 6 digits from the app')).toBeInTheDocument();
    expect(mfa.challengeAndVerify).not.toHaveBeenCalled();

    await user.type(code, '3 456');
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByRole('alert')).toHaveTextContent("That code isn't right");

    mfa.challengeAndVerify.mockResolvedValueOnce({ error: null });
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect((await screen.findAllByRole('link', { name: 'Coaches' })).length).toBeGreaterThan(0);
    expect(mfa.challengeAndVerify).toHaveBeenLastCalledWith({ factorId: 'phone', code: '123456' });
  });

  it('connects an app the first time, also after an unfinished attempt', async () => {
    backend.factors = [{ id: 'unfinished', status: 'unverified' }];
    mfa.enroll.mockResolvedValueOnce({
      data: {
        id: 'new',
        totp: { qr_code: 'data:image/svg+xml;utf-8,<svg/>', secret: 'ABC234', uri: 'otpauth://x' },
      },
      error: null,
    });
    mfa.challengeAndVerify.mockResolvedValueOnce({ error: null });
    const { user } = renderApp('/admin');
    await user.click(await screen.findByRole('button', { name: 'I have the app, continue' }));
    expect(await screen.findByRole('img', { name: /QR code/ })).toBeInTheDocument();
    expect(screen.getByText('ABC234')).toBeInTheDocument();
    expect(mfa.unenroll).toHaveBeenCalledWith({ factorId: 'unfinished' });
    await user.type(screen.getByLabelText('6-digit code'), '654321');
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect((await screen.findAllByRole('link', { name: 'Coaches' })).length).toBeGreaterThan(0);
    expect(mfa.challengeAndVerify).toHaveBeenCalledWith({ factorId: 'new', code: '654321' });
  });

  it('can connect an app another time', async () => {
    const { user } = renderApp('/admin');
    await user.click(await screen.findByRole('button', { name: 'Not now' }));
    expect((await screen.findAllByRole('link', { name: 'Coaches' })).length).toBeGreaterThan(0);
  });

  it('cannot skip the code once an app is connected', async () => {
    sessionStorage.setItem('second-step-postponed', 'yes');
    backend.factors = [{ id: 'phone', status: 'verified' }];
    renderApp('/admin');
    expect(await screen.findByLabelText('6-digit code')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Not now' })).not.toBeInTheDocument();
  });

  it('needs the code to choose a new password too', async () => {
    backend.factors = [{ id: 'phone', status: 'verified' }];
    mfa.challengeAndVerify.mockResolvedValueOnce({ error: null });
    const { user } = renderApp('/reset-password');
    await user.type(await screen.findByLabelText('6-digit code'), '123456');
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByLabelText('New password')).toBeInTheDocument();
  });

  it('can log out instead', async () => {
    const { user } = renderApp('/admin');
    await user.click(await screen.findByRole('button', { name: 'Log out' }));
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });
});

it('asks coaches for nothing more', async () => {
  signIn(profile('coach'));
  renderApp('/coach/exercises');
  expect((await screen.findAllByRole('link', { name: 'Exercises' })).length).toBeGreaterThan(0);
  expect(mfa.getAuthenticatorAssuranceLevel).not.toHaveBeenCalled();
});
