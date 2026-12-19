import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/Button';
import { buttonClass } from '@/components/buttonClass';
import { Icon } from '@/components/Icon';
import { Message } from '@/components/Message';
import { PageHeader } from '@/components/PageHeader';
import { planNameKey } from '@/features/auth/plans';
import { InviteDialog } from '@/features/clients/InviteDialog';
import { OpenInvites } from '@/features/clients/OpenInvites';
import { useCoachDetails } from './api';
import { PendingCoaches } from './PendingCoaches';
import { PeopleData } from './PeopleData';
import { clientsOf, coachesOf } from './people';
import { PersonCard } from './PersonCard';

export function AdminCoachesPage() {
  const { t } = useTranslation();
  // Coaches from before the sign-up form have none; the list works without them.
  const details = useCoachDetails();
  const [isInviting, setIsInviting] = useState(false);
  return (
    <>
      <PageHeader
        title={t('nav.coaches')}
        action={
          <Button onClick={() => setIsInviting(true)}>
            <Icon name="plus" />
            {t('admin.inviteCoach')}
          </Button>
        }
      />
      <PeopleData>
        {(people) => {
          const all = coachesOf(people);
          const pending = all.filter((coach) => coach.awaiting_approval);
          const coaches = all.filter((coach) => !coach.awaiting_approval);
          return (
            <>
              <PendingCoaches coaches={pending} />
              {coaches.length === 0 ? (
                <Message title={t('admin.coachesEmpty')} body={t('admin.coachesEmptyBody')} />
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {coaches.map((coach) => {
                    const clients = clientsOf(people).filter(
                      ({ coach_id }) => coach_id === coach.id,
                    );
                    const plan = details.data?.find(({ coach_id }) => coach_id === coach.id)?.plan;
                    const trained = clients.filter(({ workouts_in_week }) => workouts_in_week > 0);
                    return (
                      <PersonCard
                        key={coach.id}
                        person={coach}
                        details={[
                          ...(plan ? [`${t('admin.plan')}: ${t(planNameKey(plan))}`] : []),
                          t('admin.clientCount', { count: clients.length }),
                          t('admin.trainedCount', { value: trained.length }),
                        ]}
                        action={
                          <Link
                            to={`/admin/clients?coach=${coach.id}`}
                            className={buttonClass('secondary')}
                          >
                            {t('admin.showClients')}
                          </Link>
                        }
                      />
                    );
                  })}
                </ul>
              )}
            </>
          );
        }}
      </PeopleData>
      <OpenInvites />
      {isInviting && <InviteDialog onClose={() => setIsInviting(false)} />}
    </>
  );
}
