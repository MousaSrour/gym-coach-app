import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useProfile } from '@/features/auth/authContext';
import { supabase } from '@/lib/supabase';
import type { Invite, Profile } from '@/types/models';

async function fetchClients(): Promise<Profile[]> {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'client')
    .order('is_active', { ascending: false })
    .order('full_name')
    .throwOnError();
  return data;
}

async function fetchOpenInvites(): Promise<Invite[]> {
  const { data } = await supabase
    .from('invites')
    .select('*')
    .is('used_at', null)
    .order('created_at', { ascending: false })
    .throwOnError();
  return data;
}

async function createInvite(clientName: string): Promise<Invite> {
  const { data } = await supabase
    .from('invites')
    .insert({ client_name: clientName })
    .select()
    .single()
    .throwOnError();
  return data;
}

/** Admins invite coaches and coaches invite clients; the database applies the same rule. */
export const useInvitee = () => (useProfile().role === 'admin' ? 'coach' : 'client');

export const inviteUrl = (code: string) => `${window.location.origin}/join/${code}`;

export const useClients = () => useQuery({ queryKey: ['clients'], queryFn: fetchClients });

export const useOpenInvites = () => useQuery({ queryKey: ['invites'], queryFn: fetchOpenInvites });

export function useCreateInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createInvite,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['invites'] }),
  });
}

export function useDeleteInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await supabase.from('invites').delete().eq('id', id).throwOnError();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['invites'] }),
  });
}

export function useSetClientActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      await supabase
        .rpc('set_client_active', { p_client_id: id, p_is_active: isActive })
        .throwOnError();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['clients'] }),
  });
}
