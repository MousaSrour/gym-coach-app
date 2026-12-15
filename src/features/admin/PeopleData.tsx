import type { ReactNode } from 'react';
import { LoadError } from '@/components/LoadError';
import { Spinner } from '@/components/Spinner';
import { usePeople, type Person } from './api';

/** Loads everybody once for all admin pages, with the usual loading and error states. */
export function PeopleData({ children }: { children: (people: Person[]) => ReactNode }) {
  const people = usePeople();
  if (people.isPending) return <Spinner />;
  // Data that is already on screen stays there when a later refresh fails.
  if (!people.data) return <LoadError error={people.error} onRetry={people.refetch} />;
  return children(people.data);
}
