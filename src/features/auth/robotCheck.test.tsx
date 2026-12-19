import { AuthApiError } from '@supabase/supabase-js';
import { screen } from '@testing-library/react';
import type userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { resetBackend, supabase } from '@/test/fakeSupabase';
import { renderApp } from '@/test/renderApp';

vi.mock('@/lib/supabase', () => import('@/test/fakeSupabase'));

type Options = { sitekey: string } & Record<'callback' | 'error-callback', (value: string) => void>;
const render = vi.fn<(box: HTMLElement, options: Options) => string>();
const remove = vi.fn();
const script = () => document.querySelector<HTMLScriptElement>('script[src*="turnstile"]');

/** The page asks for the script just after it appears, so wait for it. */
const requestedScript = () =>
  vi.waitFor(() => {
    const element = script();
    if (!element) throw new Error('not requested yet');
    return element;
  });

beforeEach(() => {
  resetBackend();
  vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'site-key');
});
afterEach(() => {
  vi.unstubAllEnvs();
  render.mockReset();
});

async function logIn(user: ReturnType<typeof userEvent.setup>) {
  await user.type(await screen.findByLabelText('Email'), 'a@example.com');
  await user.type(screen.getByLabelText('Password'), 'secret-1');
  await user.click(screen.getByRole('button', { name: 'Log in' }));
}

// Runs first: later tests find the script loaded already.
it('explains a blocked script and downloads it again on the next try', async () => {
  const { user } = renderApp('/login');
  await screen.findByLabelText('Email');
  (await requestedScript()).onerror!(new Event('error'));
  expect(script()).toBeNull();
  await logIn(user);
  (await requestedScript()).onerror!(new Event('error'));
  expect(await screen.findByRole('alert')).toHaveTextContent("you're not a robot");
  expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();

  await user.click(screen.getByRole('button', { name: 'Log in' }));
  render.mockImplementation((_, options) => {
    queueMicrotask(() => options.callback('proof'));
    return 'widget';
  });
  supabase.auth.signInWithPassword.mockResolvedValueOnce({
    error: new AuthApiError('captcha', 400, 'captcha_failed'),
  });
  Object.assign(window, { turnstile: { render, remove } });
  (await requestedScript()).onload!(new Event('load'));
  expect(await screen.findByRole('alert')).toHaveTextContent("you're not a robot");
  expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith(
    expect.objectContaining({ options: { captchaToken: 'proof' } }),
  );
  expect(remove).toHaveBeenCalledWith('widget');
});

it('gets a new proof for every attempt and sends nothing when the check fails', async () => {
  supabase.auth.signInWithPassword.mockResolvedValue({
    error: new AuthApiError('wrong', 400, 'invalid_credentials'),
  });
  const { user } = renderApp('/login');
  for (const proof of ['one', 'two']) {
    render.mockImplementationOnce((_, options) => {
      queueMicrotask(() => options.callback(proof));
      return proof;
    });
  }
  render.mockImplementationOnce((_, options) => {
    queueMicrotask(() => options['error-callback']('300010'));
    return 'three';
  });
  await logIn(user);
  expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password');
  await user.click(screen.getByRole('button', { name: 'Log in' }));
  await vi.waitFor(() => expect(supabase.auth.signInWithPassword).toHaveBeenCalledTimes(2));
  expect(supabase.auth.signInWithPassword).toHaveBeenLastCalledWith(
    expect.objectContaining({ options: { captchaToken: 'two' } }),
  );
  await user.click(await screen.findByRole('button', { name: 'Log in' }));
  await vi.waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent("you're not a robot"));
  expect(supabase.auth.signInWithPassword).toHaveBeenCalledTimes(2);
});

it('keeps waiting for somebody who is slow to tick the box', async () => {
  render.mockReturnValueOnce('widget');
  const { user } = renderApp('/login');
  await logIn(user);
  await vi.waitFor(() => expect(render).toHaveBeenCalled());
  const options = render.mock.lastCall![1];
  // Cloudflare then shows a new box by itself, as long as we don't give up.
  expect(options).toMatchObject({ 'refresh-timeout': 'auto' });
  expect(options).not.toHaveProperty('timeout-callback');
  supabase.auth.signInWithPassword.mockResolvedValueOnce({ error: null });
  options.callback('late-proof');
  await vi.waitFor(() =>
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith(
      expect.objectContaining({ options: { captchaToken: 'late-proof' } }),
    ),
  );
});

it('also protects password resets', async () => {
  render.mockImplementation((_, options) => {
    queueMicrotask(() => options.callback('reset-proof'));
    return 'widget';
  });
  supabase.auth.resetPasswordForEmail.mockResolvedValue({ error: null });
  const { user } = renderApp('/forgot-password');
  await user.type(await screen.findByLabelText('Email'), 'a@example.com');
  await user.click(screen.getByRole('button', { name: /send/i }));
  await vi.waitFor(() =>
    expect(supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
      'a@example.com',
      expect.objectContaining({ captchaToken: 'reset-proof' }),
    ),
  );
});
