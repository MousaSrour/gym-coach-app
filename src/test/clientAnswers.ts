import type { ClientDetails } from '@/types/models';

/** A client who answered the questions and has no health issues. */
export const answeredDetails = (
  clientId: string,
  changes: Partial<ClientDetails> = {},
): ClientDetails => ({
  client_id: clientId,
  birth_date: '1990-05-17',
  height_cm: 180,
  goal: 'build_muscle',
  experience: 'none',
  days_per_week: 3,
  place: 'gym',
  home_equipment: '',
  injuries: '',
  conditions: '',
  disabilities: '',
  allergies: '',
  other_notes: '',
  health_consent_at: '2026-12-01T10:00:00Z',
  updated_at: '2026-12-01T10:00:00Z',
  ...changes,
});
