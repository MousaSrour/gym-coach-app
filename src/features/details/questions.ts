import type { ClientDetails } from '@/types/models';

export const GOALS = [
  'lose_weight',
  'build_muscle',
  'get_stronger',
  'get_fitter',
  'other',
] as const satisfies readonly ClientDetails['goal'][];

export const EXPERIENCES = [
  'none',
  'under_a_year',
  'over_a_year',
] as const satisfies readonly ClientDetails['experience'][];

export const PLACES = ['gym', 'home', 'both'] as const satisfies readonly ClientDetails['place'][];

/** Each is answered with "none" or a description. */
export const HEALTH_TOPICS = ['injuries', 'conditions', 'disabilities', 'allergies'] as const;

export type HealthTopic = (typeof HEALTH_TOPICS)[number];

/** Whether there is anything the coach must read before making a plan. */
export const hasHealthNote = (details: Pick<ClientDetails, HealthTopic | 'other_notes'>) =>
  HEALTH_TOPICS.some((topic) => details[topic]) || !!details.other_notes;
