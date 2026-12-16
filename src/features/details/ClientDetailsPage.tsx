import { useTranslation } from 'react-i18next';
import { LoadError } from '@/components/LoadError';
import { Message } from '@/components/Message';
import { Spinner } from '@/components/Spinner';
import { useCoachClient } from '@/features/clients/coachClient';
import { useClientAnswers } from './api';
import { DetailsSummary } from './DetailsSummary';

/** What a client answered. The coach can only look. */
export function ClientDetailsPage() {
  const { t } = useTranslation();
  const answers = useClientAnswers(useCoachClient().client.id);

  if (answers.isPending) return <Spinner />;
  if (answers.isError) return <LoadError error={answers.error} onRetry={answers.refetch} />;
  if (!answers.data) {
    return <Message title={t('details.noAnswersTitle')} body={t('details.noAnswersBody')} />;
  }
  return <DetailsSummary answers={answers.data} />;
}
