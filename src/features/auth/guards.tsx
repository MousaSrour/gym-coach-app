import { useTranslation } from 'react-i18next';
import { Navigate, Outlet } from 'react-router';
import { Button } from '@/components/Button';
import { ContactEmail } from '@/components/ContactEmail';
import { FullPageMessage } from '@/components/Message';
import { FullPageSpinner, StartupSpinner } from '@/components/Spinner';
import type { UserRole } from '@/types/models';
import { logOut } from './api';
import { useAuth } from './authContext';
import { AuthLayout } from './AuthLayout';
import { SecondStep } from './SecondStep';
import { useSecondStep } from './secondStepApi';

const HOME: Record<UserRole, string> = { admin: '/admin', coach: '/coach', client: '/' };

/**
 * Sends people to the screens of their role. This is only for convenience: the
 * database policies are what actually protect the data.
 */
export function RequireRole({ role }: { role: UserRole }) {
  const { t } = useTranslation();
  const auth = useAuth();

  if (auth.status === 'loading') return <FullPageSpinner />;
  if (auth.status === 'signedOut') return <Navigate to="/login" replace />;
  if (auth.status === 'error') {
    return (
      <FullPageMessage
        title={t('common.somethingWrong')}
        body={t('common.checkConnection')}
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={auth.retry}>{t('common.retry')}</Button>
            <Button variant="secondary" onClick={logOut}>
              {t('common.logout')}
            </Button>
          </div>
        }
      />
    );
  }
  if (auth.profile.awaiting_approval) {
    return (
      <FullPageMessage
        title={t('auth.awaitingTitle')}
        body={t('auth.awaitingBody')}
        action={
          <div className="space-y-4">
            <Button onClick={logOut}>{t('common.logout')}</Button>
            <ContactEmail />
          </div>
        }
      />
    );
  }
  if (!auth.profile.is_active) {
    return (
      <FullPageMessage
        title={t('auth.inactiveTitle')}
        body={t(auth.profile.role === 'client' ? 'auth.inactiveBody' : 'auth.inactiveCoachBody')}
        action={
          <div className="space-y-4">
            <Button onClick={logOut}>{t('common.logout')}</Button>
            <ContactEmail />
          </div>
        }
      />
    );
  }
  if (auth.profile.role !== role) return <Navigate to={HOME[auth.profile.role]} replace />;
  return role === 'admin' ? <AdminOutlet userId={auth.profile.id} /> : <Outlet />;
}

function AdminOutlet({ userId }: { userId: string }) {
  const isDone = useSecondStep(userId).data?.step === 'done';
  if (isDone) return <Outlet />;
  return (
    <AuthLayout>
      <SecondStep userId={userId}>{null}</SecondStep>
    </AuthLayout>
  );
}

/** Login and "forgot password" make no sense for somebody who is signed in. */
export function SignedOutOnly() {
  const auth = useAuth();
  if (auth.status === 'loading') return <StartupSpinner />;
  return auth.status === 'signedOut' ? <Outlet /> : <Navigate to="/" replace />;
}
