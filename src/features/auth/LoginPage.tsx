import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { logIn } from './api';
import { authErrorKey } from './authErrors';
import { EmailField } from './EmailField';
import { TextLink } from './TextLink';
import { useRobotCheck } from './useRobotCheck';
import { useForm } from '@/lib/useForm';
import { validators } from '@/lib/validation';

export function LoginPage() {
  const { t } = useTranslation();
  const { robotBox, checkRobot } = useRobotCheck();
  const form = useForm({
    fields: { email: validators.email, password: validators.required },
    submit: async ({ email, password }) => logIn(email.trim(), password, await checkRobot()),
    errorKey: authErrorKey,
  });

  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">{t('auth.loginTitle')}</h1>
      <form onSubmit={form.onSubmit} noValidate className="space-y-5">
        {form.errorMessage && <Alert>{form.errorMessage}</Alert>}
        <EmailField {...form.fieldProps('email')} />
        <TextField
          label={t('auth.password')}
          type="password"
          dir="ltr"
          autoComplete="current-password"
          {...form.fieldProps('password')}
        />
        <div ref={robotBox} className="empty:hidden" />
        <Button type="submit" className="w-full" isLoading={form.isPending}>
          {t('auth.loginAction')}
        </Button>
      </form>
      <TextLink to="/forgot-password">{t('auth.forgotLink')}</TextLink>
      <p className="mt-4 text-center text-stone-600">{t('auth.haveInvite')}</p>
      <TextLink to="/coach-signup">{t('signup.loginLink')}</TextLink>
    </>
  );
}
