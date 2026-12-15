import type { Session } from '@supabase/supabase-js';
import { createContext, use } from 'react';
import type { Profile } from '@/types/models';

export type AuthState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  /** There is a session, but the profile could not be loaded. */
  | { status: 'error'; retry: () => void }
  | { status: 'signedIn'; session: Session; profile: Profile };

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const state = use(AuthContext);
  if (!state) throw new Error('useAuth must be used inside <AuthProvider>');
  return state;
}

/** For screens behind <RequireRole>, where somebody is always signed in. */
export function useProfile(): Profile {
  const state = useAuth();
  if (state.status !== 'signedIn') throw new Error('useProfile needs a signed-in user');
  return state.profile;
}
