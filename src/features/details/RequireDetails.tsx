import { Navigate, Outlet } from 'react-router';
import { LoadError } from '@/components/LoadError';
import { Spinner } from '@/components/Spinner';
import { useProfile } from '@/features/auth/authContext';
import { isComplete, useClientAnswers } from './api';

/** Clients answer the questions and accept the declaration once, before they get to the rest of the app. */
export function RequireDetails() {
  const answers = useClientAnswers(useProfile().id);
  // Looks at the data first: a failed refresh must not interrupt a workout.
  if (answers.data && isComplete(answers.data)) return <Outlet />;
  if (answers.data !== undefined) return <Navigate to="/welcome" replace />;
  if (answers.isError) return <LoadError error={answers.error} onRetry={answers.refetch} />;
  return <Spinner />;
}
