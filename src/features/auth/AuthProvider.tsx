import type { Session } from '@supabase/supabase-js';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { changeLanguage, storedLanguage } from '@/i18n';
import { isLanguage } from '@/i18n/languages';
import { supabase } from '@/lib/supabase';
import { fetchProfile } from './api';
import { AuthContext, type AuthState } from './authContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  // undefined = Supabase has not restored the saved session yet.
  const [session, setSession] = useState<Session | null>();
  const userId = session?.user.id;

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      // Never leave one user's data behind for the next one on this device.
      if (event === 'SIGNED_OUT') queryClient.clear();
      setSession(next);
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  const {
    data: profile,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['profile', userId],
    queryFn: () => fetchProfile(userId!),
    enabled: !!userId,
  });

  // A new device follows the language saved in the profile.
  useEffect(() => {
    if (profile && !storedLanguage() && isLanguage(profile.locale)) changeLanguage(profile.locale);
  }, [profile]);

  const state = useMemo((): AuthState => {
    if (session === undefined) return { status: 'loading' };
    if (session === null) return { status: 'signedOut' };
    if (profile) return { status: 'signedIn', session, profile };
    if (isError) return { status: 'error', retry: () => void refetch() };
    return { status: 'loading' };
  }, [session, profile, isError, refetch]);

  return <AuthContext value={state}>{children}</AuthContext>;
}
