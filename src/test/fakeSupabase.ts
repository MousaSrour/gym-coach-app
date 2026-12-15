import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { vi } from 'vitest';
import type { InviteInfo } from '@/features/auth/api';
import type { Profile } from '@/types/models';

type Listener = (event: AuthChangeEvent, session: Session | null) => void;

/** What the fake backend currently holds. Tests change this directly. */
export const backend = {
  session: null as Session | null,
  profile: null as Profile | null,
  invite: null as InviteInfo | null,
};

const listeners = new Set<Listener>();

export function signIn(profile: Profile): void {
  backend.profile = profile;
  backend.session = { user: { id: profile.id } } as Session;
  listeners.forEach((listener) => listener('SIGNED_IN', backend.session));
}

/** A query builder that accepts any filters and then returns `result`. */
const query = (result: (isSingle: boolean) => unknown) => {
  let isSingle = false;
  const builder = {
    select: () => builder,
    update: () => builder,
    eq: () => builder,
    is: () => builder,
    order: () => builder,
    single: () => {
      isSingle = true;
      return builder;
    },
    throwOnError: () => Promise.resolve().then(() => result(isSingle)),
  };
  return builder;
};

/** Covers only the calls the auth screens make. */
export const supabase = {
  auth: {
    onAuthStateChange: (listener: Listener) => {
      listeners.add(listener);
      queueMicrotask(() => listener('INITIAL_SESSION', backend.session));
      return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } };
    },
    signInWithPassword: vi.fn(),
    signUp: vi.fn(),
    updateUser: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    signOut: vi.fn(() => {
      backend.session = null;
      listeners.forEach((listener) => listener('SIGNED_OUT', null));
      return Promise.resolve({ error: null });
    }),
  },
  from: vi.fn((table: string) =>
    query((isSingle) => {
      // Lists (clients, invites…) are empty; only the own profile exists.
      if (table !== 'profiles' || !isSingle) return { data: [] };
      if (!backend.profile) throw new Error('no profile');
      return { data: backend.profile };
    }),
  ),
  rpc: vi.fn(() => query(() => ({ data: backend.invite ? [backend.invite] : [] }))),
};

export function resetBackend(): void {
  Object.assign(backend, { session: null, profile: null, invite: null });
  listeners.clear();
  vi.clearAllMocks();
}
