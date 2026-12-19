import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { LoadError } from '@/components/LoadError';
import { Spinner } from '@/components/Spinner';
import { planNameKey } from '@/features/auth/plans';
import { formatDate } from '@/lib/dates';
import type { CoachDetails } from '@/types/models';
import { useApproveCoach, useCoachDetails, useDeclineCoach, type Person } from './api';

const FIELDS = [
  ['phone', 'auth.phone'],
  ['certification', 'auth.certification'],
  ['certification_number', 'auth.certificationNumber'],
  ['gym', 'auth.gym'],
  ['city', 'auth.city'],
  ['bio', 'auth.bio'],
] as const;

/** Coaches who joined through an invite and wait for an admin to let them in. */
export function PendingCoaches({ coaches }: { coaches: Person[] }) {
  const { t } = useTranslation();
  const details = useCoachDetails();
  if (coaches.length === 0) return null;

  return (
    <section aria-labelledby="pending-heading" className="mb-8">
      <h2 id="pending-heading" className="mb-1 text-xl font-bold">
        {t('admin.pendingTitle')}
      </h2>
      <p className="mb-3 text-stone-600">{t('admin.pendingBody')}</p>
      {details.isPending ? (
        <Spinner />
      ) : details.isError ? (
        <LoadError error={details.error} onRetry={details.refetch} />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {coaches.map((coach) => (
            <PendingCoach
              key={coach.id}
              coach={coach}
              details={details.data.find(({ coach_id }) => coach_id === coach.id)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function PendingCoach({ coach, details }: { coach: Person; details: CoachDetails | undefined }) {
  const { t, i18n } = useTranslation();
  const approve = useApproveCoach();
  const decline = useDeclineCoach();
  const [confirming, setConfirming] = useState<'approve' | 'decline'>();
  const name = coach.full_name;

  return (
    <li
      aria-label={name}
      className="flex flex-col rounded-xl border-2 border-amber-300 bg-amber-50 p-4 text-start"
    >
      <h3 className="text-lg font-semibold">
        <bdi>{name}</bdi>
      </h3>
      <p className="text-sm break-all text-stone-600">
        <bdi>{coach.email}</bdi>
        {' · '}
        {t('admin.joinedOn', { date: formatDate(coach.created_at.slice(0, 10), i18n.language) })}
      </p>
      <dl className="my-3 flex-1 space-y-1">
        {details && (
          <div>
            <dt className="inline font-medium">{t('admin.plan')}: </dt>
            <dd className="inline font-semibold">{t(planNameKey(details.plan))}</dd>
          </div>
        )}
        {FIELDS.map(([field, label]) => (
          <div key={field}>
            <dt className="inline font-medium">{t(label)}: </dt>
            <dd dir="auto" className="inline whitespace-pre-line">
              {details?.[field] || t('admin.notGiven')}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-2 border-t border-amber-200 pt-3">
        <Button onClick={() => setConfirming('approve')}>{t('admin.approve')}</Button>
        <Button variant="secondary" onClick={() => setConfirming('decline')}>
          {t('admin.decline')}
        </Button>
      </div>
      {confirming === 'approve' && (
        <ConfirmDialog
          title={t('admin.approveTitle', { name })}
          body={t('admin.approveBody', { name })}
          confirmLabel={t('admin.approve')}
          onConfirm={() => approve.mutateAsync(coach.id)}
          onClose={() => setConfirming(undefined)}
          tone="primary"
        />
      )}
      {confirming === 'decline' && (
        <ConfirmDialog
          title={t('admin.declineTitle', { name })}
          body={t('admin.declineBody')}
          confirmLabel={t('admin.decline')}
          onConfirm={() => decline.mutateAsync(coach.id)}
          onClose={() => setConfirming(undefined)}
        />
      )}
    </li>
  );
}
