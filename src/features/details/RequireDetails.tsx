import { Navigate, Outlet } from 'react-router';
import { LoadError } from '@/components/LoadError';
import { Spinner } from '@/components/Spinner';
import { useProfile } from '@/features/auth/authContext';
import { useClientAnswers } from './api';

/** Clients answer the questions once, before they get to the rest of the app. */
export function RequireDetails() {
  const answers = useClientAnswers(useProfile().id);
  // Looks at the data first: a failed refresh must not interrupt a workout.
  if (answers.data) return <Outlet />;
  if (answers.data === null) return <Navigate to="/welcome" replace />;
  if (answers.isError) return <LoadError error={answers.error} onRetry={answers.refetch} />;
  return <Spinner />;
}
