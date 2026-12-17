import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { buttonClass } from '@/components/buttonClass';
import { ContactEmail } from '@/components/ContactEmail';
import { PageHeader } from '@/components/PageHeader';
import { useProfile } from '@/features/auth/authContext';
import { useClientAnswers } from './api';
import { DetailsSummary } from './DetailsSummary';

export function MyDetailsPage() {
  const { t } = useTranslation();
  const { data: answers } = useClientAnswers(useProfile().id);
  return (
    <>
      <PageHeader
        title={t('nav.details')}
        action={
          <Link to="/details/edit" className={buttonClass('secondary')}>
            {t('common.edit')}
          </Link>
        }
      />
      {answers && <DetailsSummary answers={answers} />}
      <footer className="mt-6">
        <ContactEmail />
      </footer>
    </>
  );
}
