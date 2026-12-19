import { useTranslation } from 'react-i18next';
import { Link, Navigate } from 'react-router';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { buttonClass } from '@/components/buttonClass';
import { Message } from '@/components/Message';
import { StartupSpinner } from '@/components/Spinner';
import { TextField } from '@/components/TextField';
import { setNewPassword } from './api';
import { useAuth } from './authContext';
import { authErrorKey } from './authErrors';
import { SecondStep } from './SecondStep';
import { useForm } from '@/lib/useForm';
import { validators } from '@/lib/validation';

/** Opened from the reset email; Supabase signs the user in from the link itself. */
export function ResetPasswordPage() {
  const { t } = useTranslation();
  const auth = useAuth();
  const form = useForm({
    fields: { password: validators.newPassword },
    submit: ({ password }) => setNewPassword(password),
    errorKey: authErrorKey,
  });

  if (form.isSuccess) return <Navigate to="/" replace />;
  if (auth.status === 'loading') return <StartupSpinner />;
  if (auth.status === 'signedOut') {
    return (
      <Message
        title={t('auth.resetExpiredTitle')}
        body={t('auth.resetExpiredBody')}
        action={
          <Link to="/forgot-password" className={buttonClass()}>
            {t('auth.forgotAction')}
          </Link>
        }
      />
    );
  }

  const page = (
    <>
      <h1 className="mb-6 text-3xl font-bold">{t('auth.resetTitle')}</h1>
      <form onSubmit={form.onSubmit} noValidate className="space-y-5">
        {form.errorMessage && <Alert>{form.errorMessage}</Alert>}
        <TextField
          label={t('auth.newPassword')}
          hint={t('auth.passwordHint')}
          type="password"
          dir="ltr"
          autoComplete="new-password"
          {...form.fieldProps('password')}
        />
        <Button type="submit" className="w-full" isLoading={form.isPending}>
          {t('auth.resetAction')}
        </Button>
      </form>
    </>
  );
  // Supabase changes an admin's password only after the code from their phone.
  return auth.status === 'signedIn' && auth.profile.role === 'admin' ? (
    <SecondStep userId={auth.profile.id}>{page}</SecondStep>
  ) : (
    page
  );
}
