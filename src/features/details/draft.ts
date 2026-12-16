import type { ClientDetails } from '@/types/models';
import type { ClientAnswers } from './api';
import { HEALTH_TOPICS, type HealthTopic } from './questions';

/** Everything typed so far, by field name. Kept while moving between the steps. */
export type Draft = Record<string, string | undefined>;

export const NO_YES = ['no', 'yes'] as const;

/** The name of the "none / yes" question that belongs to a health topic. */
export const hasField = (topic: HealthTopic) => `${topic}_has`;

/**
 * Fills the form with the saved answers, for changing them. The declaration is
 * left open: it has to be accepted for every new version of the answers.
 */
export function toDraft({ details, weight }: ClientAnswers): Draft {
  return {
    ...Object.fromEntries(Object.entries(details).map(([name, value]) => [name, String(value)])),
    ...Object.fromEntries(
      HEALTH_TOPICS.map((topic) => [hasField(topic), details[topic] ? 'yes' : 'no']),
    ),
    weight_kg: weight ? String(weight.weight_kg) : undefined,
    consent: 'yes',
  };
}

/** The arguments of the database function. Only used when every step is valid. */
export function toAnswers(draft: Draft) {
  const text = (name: string) => draft[name]?.trim() ?? '';
  const health = (topic: HealthTopic) => (draft[hasField(topic)] === 'yes' ? text(topic) : '');
  return {
    p_birth_date: text('birth_date'),
    p_height_cm: Number(draft.height_cm),
    p_weight_kg: Number(draft.weight_kg),
    p_goal: draft.goal as ClientDetails['goal'],
    p_experience: draft.experience as ClientDetails['experience'],
    p_days_per_week: Number(draft.days_per_week),
    p_place: draft.place as ClientDetails['place'],
    p_home_equipment: draft.place === 'gym' ? '' : text('home_equipment'),
    p_injuries: health('injuries'),
    p_conditions: health('conditions'),
    p_disabilities: health('disabilities'),
    p_allergies: health('allergies'),
    p_other_notes: text('other_notes'),
    p_health_consent: draft.consent === 'yes',
    p_declaration_accepted: draft.declaration === 'yes',
  };
}
