import { useTranslation } from 'react-i18next';
import type { ClientStatus } from '@/features/details/api';
import type { Profile } from '@/types/models';

interface ClientTagsProps {
  client: Profile;
  status: ClientStatus | undefined;
}

/** What needs the coach's attention, under a client's name in the list. */
export function ClientTags({ client, status }: ClientTagsProps) {
  const { t } = useTranslation();
  const tags = [
    !client.is_active && { label: t('clients.paused'), color: 'bg-red-50 text-red-800' },
    status?.hasHealthNote && {
      label: t('clients.healthNote'),
      color: 'bg-amber-100 text-amber-900',
    },
    status?.hasAnswers &&
      !status.hasPlan && {
        label: t('clients.waitingForPlan'),
        color: 'bg-brand-100 text-brand-800',
      },
    !status?.hasAnswers && {
      label: t('clients.noAnswers'),
      color: 'bg-stone-100 text-stone-700',
    },
  ].filter((tag) => !!tag);

  if (tags.length === 0) return null;
  return (
    <span className="mt-1.5 flex flex-wrap gap-1.5">
      {tags.map(({ label, color }) => (
        <span key={label} className={`rounded-lg px-2 py-0.5 text-sm font-medium ${color}`}>
          {label}
        </span>
      ))}
    </span>
  );
}
