import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import { useClientAnswers } from './api';
import { hasHealthNote } from './questions';

/** Above the plan, so the coach can't miss a health issue while choosing exercises. */
export function HealthNotice({ clientId }: { clientId: string }) {
  const { t } = useTranslation();
  const { data: answers, isError } = useClientAnswers(clientId);
  const isUnknown = answers === undefined && isError;
  if (!isUnknown && !(answers && hasHealthNote(answers.details))) return null;

  return (
    <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-amber-900">
      <Icon name="alert" />
      <p>
        {t(isUnknown ? 'details.healthUnknown' : 'details.healthNotice')}{' '}
        <Link
          to={`/coach/clients/${clientId}/details`}
          className="font-semibold underline outline-brand-700 focus-visible:outline-2"
        >
          {t('details.healthNoticeLink')}
        </Link>
      </p>
    </div>
  );
}
