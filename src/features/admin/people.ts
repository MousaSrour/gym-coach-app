import type { Person } from './api';

export const coachesOf = (people: Person[]) => people.filter(({ role }) => role === 'coach');
export const clientsOf = (people: Person[]) => people.filter(({ role }) => role === 'client');

const hasTrained = (client: Person) => client.workouts_in_week > 0;

/** The numbers and names on the overview. Paused people don't count. */
export function summarize(people: Person[]) {
  const active = people.filter((person) => person.is_active && !person.awaiting_approval);
  const clients = clientsOf(active);
  return {
    coachCount: coachesOf(active).length,
    clientCount: clients.length,
    trainedCount: clients.filter(hasTrained).length,
    workoutCount: clients.reduce((sum, client) => sum + client.workouts_in_week, 0),
    quiet: clients.filter((client) => client.training_days > 0 && !hasTrained(client)),
    withoutPlan: clients.filter((client) => client.training_days === 0),
  };
}

export function filterClients(
  people: Person[],
  { text, coachId }: { text: string; coachId: string },
): Person[] {
  const search = text.trim().toLowerCase();
  return clientsOf(people).filter(
    (client) =>
      (!coachId || client.coach_id === coachId) &&
      [client.full_name, client.email].some((value) => value.toLowerCase().includes(search)),
  );
}
