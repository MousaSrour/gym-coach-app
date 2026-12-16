import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { BackLink } from '@/components/BackLink';
import { useProfile } from '@/features/auth/authContext';
import { useClientAnswers } from './api';
import { DetailsForm } from './DetailsForm';
import { toDraft } from './draft';

export function EditDetailsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: answers } = useClientAnswers(useProfile().id);
  // <RequireDetails> has already loaded them.
  if (!answers) return null;
  return (
    <DetailsForm
      initial={toDraft(answers)}
      hasConsent
      onSaved={() => void navigate('/details', { replace: true })}
      intro={
        <>
          <BackLink to="/details">{t('nav.details')}</BackLink>
          <h1 className="mb-6 text-2xl font-bold">{t('details.editTitle')}</h1>
        </>
      }
    />
  );
}
