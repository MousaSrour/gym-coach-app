import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useProfile } from '@/features/auth/authContext';
import { supabase } from '@/lib/supabase';
import type { ClientDeclaration, ClientDetails, ClientWeight } from '@/types/models';
import { DECLARATION_VERSION } from './declaration';
import { toAnswers, type Draft } from './draft';
import { hasHealthNote } from './questions';

export interface ClientAnswers {
  details: ClientDetails;
  /** The latest one. */
  weight: ClientWeight | undefined;
  /** The latest one, possibly of an older text. */
  declaration: ClientDeclaration | undefined;
}

/** Null until the client has answered the questions. */
async function fetchAnswers(clientId: string): Promise<ClientAnswers | null> {
  const [details, weights, declarations] = await Promise.all([
    supabase.from('client_details').select('*').eq('client_id', clientId).throwOnError(),
    supabase
      .from('client_weights')
      .select('*')
      .eq('client_id', clientId)
      .order('measured_on', { ascending: false })
      .limit(1)
      .throwOnError(),
    supabase
      .from('client_declarations')
      .select('id, client_id, version, language, accepted_at')
      .eq('client_id', clientId)
      .order('accepted_at', { ascending: false })
      .limit(1)
      .throwOnError(),
  ]);
  if (!details.data[0]) return null;
  return {
    details: details.data[0],
    weight: weights.data[0],
    declaration: declarations.data[0],
  };
}

/** Answered everything and accepted the current declaration. */
export const isComplete = (answers: ClientAnswers) =>
  answers.declaration?.version === DECLARATION_VERSION;

const answersKey = (clientId: string) => ['client-answers', clientId];

export const useClientAnswers = (clientId: string) =>
  useQuery({ queryKey: answersKey(clientId), queryFn: () => fetchAnswers(clientId) });

export function useSaveMyAnswers() {
  const { id } = useProfile();
  const { i18n } = useTranslation();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (draft: Draft) => {
      await supabase
        .rpc('save_my_details', {
          ...toAnswers(draft),
          p_declaration_version: DECLARATION_VERSION,
          p_declaration_language: i18n.language,
        })
        .throwOnError();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: answersKey(id) }),
  });
}

/** What the coach has to know about a client at a glance. */
export interface ClientStatus {
  hasAnswers: boolean;
  hasHealthNote: boolean;
  hasPlan: boolean;
}

export const CLIENT_STATUS_KEY = ['client-status'];

/** By client id. A client who is missing has neither answers nor a plan. */
async function fetchClientStatus(): Promise<Map<string, ClientStatus>> {
  const [details, days] = await Promise.all([
    supabase
      .from('client_details')
      .select('client_id, injuries, conditions, disabilities, allergies, other_notes')
      .throwOnError(),
    supabase.from('plan_days').select('client_id, items:plan_exercises(id)').throwOnError(),
  ]);
  const answers = new Map(details.data.map((row) => [row.client_id, row]));
  const planned = new Set(
    days.data.filter(({ items }) => items.length > 0).map(({ client_id: id }) => id),
  );
  return new Map(
    [...new Set([...answers.keys(), ...planned])].map((id) => {
      const row = answers.get(id);
      return [
        id,
        { hasAnswers: !!row, hasHealthNote: !!row && hasHealthNote(row), hasPlan: planned.has(id) },
      ];
    }),
  );
}

export const useClientStatus = () =>
  useQuery({ queryKey: CLIENT_STATUS_KEY, queryFn: fetchClientStatus });
