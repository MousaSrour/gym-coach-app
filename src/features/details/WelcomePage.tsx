import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router';
import { LoadError } from '@/components/LoadError';
import { Spinner } from '@/components/Spinner';
import { useProfile } from '@/features/auth/authContext';
import { isComplete, useClientAnswers } from './api';
import { DetailsForm } from './DetailsForm';
import { toDraft } from './draft';

/** The first thing a new client sees. Leaves by itself once the answers are saved. */
export function WelcomePage() {
  const { t } = useTranslation();
  const { id, full_name: name } = useProfile();
  const answers = useClientAnswers(id);

  if (answers.data && isComplete(answers.data)) return <Navigate to="/" replace />;
  if (answers.data === undefined) {
    return answers.isError ? (
      <LoadError error={answers.error} onRetry={answers.refetch} />
    ) : (
      <Spinner />
    );
  }
  return (
    <DetailsForm
      initial={answers.data ? toDraft(answers.data) : undefined}
      hasConsent={!!answers.data}
      isDeclarationOnly={!!answers.data}
      intro={
        <header className="mb-6">
          <h1 className="text-2xl font-bold">{t('details.welcome', { name })}</h1>
          <p className="mt-1 text-stone-600">{t('details.intro')}</p>
        </header>
      }
    />
  );
}
