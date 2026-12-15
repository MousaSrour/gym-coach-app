import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useSetActive, type Person } from './api';

interface PersonCardProps {
  person: Person;
  /** What is worth knowing about this person, one line each. */
  details: ReactNode[];
  /** Shown next to the pause button. */
  action: ReactNode;
}

/** A coach or client in a list, with a button to pause or restore their access. */
export function PersonCard({ person, details, action }: PersonCardProps) {
  const { t } = useTranslation();
  const setActive = useSetActive();
  const [isConfirming, setIsConfirming] = useState(false);
  const { id, full_name: name, email, is_active: isActive, role } = person;
  const pauseBody = role === 'coach' ? 'admin.pauseCoachBody' : 'clients.pauseBody';

  return (
    <li
      aria-label={name}
      className="flex flex-col rounded-xl border border-stone-200 bg-white p-4 text-start"
    >
      <h2 className="text-lg font-semibold">
        <bdi>{name}</bdi>
        {!isActive && (
          <span className="ms-2 rounded-lg bg-red-50 px-2 py-0.5 text-sm font-medium text-red-800">
            {t('clients.paused')}
          </span>
        )}
      </h2>
      <p className="text-sm break-all text-stone-600">
        <bdi>{email}</bdi>
      </p>
      <ul className="my-3 flex-1 space-y-1">
        {details.map((detail, index) => (
          <li key={index}>{detail}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2 border-t border-stone-100 pt-3">
        {action}
        <Button variant="secondary" onClick={() => setIsConfirming(true)}>
          {t(isActive ? 'clients.pause' : 'clients.resume')}
        </Button>
      </div>
      {isConfirming && (
        <ConfirmDialog
          title={t(isActive ? 'clients.pauseTitle' : 'clients.resumeTitle', { name })}
          body={t(isActive ? pauseBody : 'admin.resumeBody')}
          confirmLabel={t(isActive ? 'clients.pause' : 'clients.resume')}
          onConfirm={() => setActive.mutateAsync({ id, isActive: !isActive })}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </li>
  );
}
