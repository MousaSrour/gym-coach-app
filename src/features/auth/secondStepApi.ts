import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

/**
 * Admins also enter a code from an authenticator app. The database gives an
 * admin no rights without it; these screens only ask for it.
 */
type SecondStepStatus =
  | { step: 'done' }
  | { step: 'code'; factorId: string }
  /** No authenticator app is connected yet. */
  | { step: 'setup' };

/**
 * Connecting an app can wait until the next visit. This only works while the
 * database doesn't ask for the code yet; afterwards a postponing admin has no rights.
 */
const POSTPONED = 'second-step-postponed';
export const postponeSetup = () => sessionStorage.setItem(POSTPONED, 'yes');

async function fetchStatus(): Promise<SecondStepStatus> {
  const level = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (level.error) throw level.error;
  if (level.data.currentLevel === 'aal2') return { step: 'done' };
  const factors = await supabase.auth.mfa.listFactors();
  if (factors.error) throw factors.error;
  // `totp` holds only apps that were confirmed with a code.
  const app = factors.data.totp[0];
  if (app) return { step: 'code', factorId: app.id };
  return sessionStorage.getItem(POSTPONED) ? { step: 'done' } : { step: 'setup' };
}

const statusKey = (userId: string) => ['second-step', userId];

export const useSecondStep = (userId: string) =>
  useQuery({
    queryKey: statusKey(userId),
    queryFn: fetchStatus,
    // A session keeps its level until logging out, so don't interrupt the work.
    staleTime: Infinity,
  });

export function useSecondStepDone(userId: string) {
  const queryClient = useQueryClient();
  return () => queryClient.setQueryData(statusKey(userId), { step: 'done' });
}

export interface AppSetup {
  factorId: string;
  qrCode: string;
  secret: string;
  /** Opens the authenticator app when the admin is on the phone itself. */
  link: string;
}

export async function startSetup(): Promise<AppSetup> {
  const factors = await supabase.auth.mfa.listFactors();
  if (factors.error) throw factors.error;
  // Left behind when somebody started before but never entered a code.
  for (const { id, status } of factors.data.all) {
    if (status === 'verified') continue;
    const { error } = await supabase.auth.mfa.unenroll({ factorId: id });
    if (error) throw error;
  }
  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: 'totp',
    friendlyName: 'Fitnamo',
    issuer: 'Fitnamo',
  });
  if (error) throw error;
  return {
    factorId: data.id,
    qrCode: data.totp.qr_code,
    secret: data.totp.secret,
    link: data.totp.uri,
  };
}

export async function sendCode(factorId: string, code: string): Promise<void> {
  const { error } = await supabase.auth.mfa.challengeAndVerify({
    factorId,
    code: code.replace(/\s/g, ''),
  });
  if (error) throw error;
}
