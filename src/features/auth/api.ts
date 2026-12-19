import type { Language } from '@/i18n/languages';
import { supabase } from '@/lib/supabase';
import type { Profile, UserRole } from '@/types/models';
import type { PlanId } from './plans';

export async function fetchProfile(userId: string): Promise<Profile> {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
    .throwOnError();
  return data;
}

export async function saveLocale(userId: string, locale: Language): Promise<void> {
  await supabase.from('profiles').update({ locale }).eq('id', userId).throwOnError();
}

export async function logIn(
  email: string,
  password: string,
  captchaToken: string | undefined,
): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
    options: { captchaToken },
  });
  if (error) throw error;
}

export async function logOut(): Promise<void> {
  // "local" keeps the user signed in on their other devices.
  await supabase.auth.signOut({ scope: 'local' });
}

export interface InviteInfo {
  coach_name: string;
  client_name: string;
  /** What the new account will be: admins invite coaches, coaches invite clients. */
  role: UserRole;
}

/** Returns null when the code is unknown, used or expired. */
export async function checkInvite(code: string): Promise<InviteInfo | null> {
  const { data } = await supabase.rpc('check_invite', { p_code: code }).throwOnError();
  return data[0] ?? null;
}

/** What a coach tells about themselves when joining. The admin reads it before approving. */
export interface CoachJoinDetails {
  phone: string;
  certification: string;
  certification_number: string;
  gym: string;
  city: string;
  bio: string;
}

interface AccountInput {
  email: string;
  password: string;
  fullName: string;
  locale: string;
  /** Proof that this isn't a robot, when that check is switched on. */
  captchaToken: string | undefined;
}

interface JoinInput extends AccountInput {
  inviteCode: string;
  coach?: CoachJoinDetails;
}

interface CoachSignUpInput extends AccountInput {
  plan: PlanId;
  coach: CoachJoinDetails;
}

/** The database trigger `handle_new_user` validates the invite and creates the profile. */
export const joinWithInvite = ({ inviteCode, coach, ...account }: JoinInput) =>
  createAccount(account, { ...coach, invite_code: inviteCode });

/** Without an invite. The coach waits for an admin, because nothing is paid online yet. */
export const signUpAsCoach = ({ plan, coach, ...account }: CoachSignUpInput) =>
  createAccount(account, { ...coach, plan });

async function createAccount(
  { email, password, fullName, locale, captchaToken }: AccountInput,
  details: object,
): Promise<{ needsConfirmation: boolean }> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { captchaToken, data: { ...details, full_name: fullName, locale } },
  });
  if (error) throw error;
  return { needsConfirmation: !data.session };
}

export async function sendPasswordReset(
  email: string,
  captchaToken: string | undefined,
): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    captchaToken,
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) throw error;
}

export async function setNewPassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}
