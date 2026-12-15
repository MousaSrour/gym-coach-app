import { useOutletContext } from 'react-router';
import type { Profile } from '@/types/models';

export interface CoachClientContext {
  client: Profile;
  /** All the coach's clients, for copying a day to someone else. */
  clients: Profile[];
}

/** The client whose pages the coach has open. Provided by <ClientLayout>. */
export const useCoachClient = () => useOutletContext<CoachClientContext>();
