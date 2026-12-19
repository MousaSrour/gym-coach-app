import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { buttonClass } from '@/components/buttonClass';
import { Message } from '@/components/Message';
import { sendPasswordReset } from './api';
import { authErrorKey } from './authErrors';
import { EmailField } from './EmailField';
import { TextLink } from './TextLink';
import { useRobotCheck } from './useRobotCheck';
import { useForm } from '@/lib/useForm';
import { validators } from '@/lib/validation';

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const { robotBox, checkRobot } = useRobotCheck();
  const form = useForm({
    fields: { email: validators.email },
    submit: async ({ email }) => sendPasswordReset(email.trim(), await checkRobot()),
    errorKey: authErrorKey,
  });

  if (form.isSuccess) {
    return (
      <Message
        title={t('auth.forgotSentTitle')}
        body={t('auth.forgotSentBody')}
        action={
          <Link to="/login" className={buttonClass('secondary')}>
            {t('auth.backToLogin')}
          </Link>
        }
      />
    );
  }

  return (
    <>
      <h1 className="text-3xl font-bold">{t('auth.forgotTitle')}</h1>
      <p className="mt-2 mb-6 text-stone-600">{t('auth.forgotBody')}</p>
      <form onSubmit={form.onSubmit} noValidate className="space-y-5">
        {form.errorMessage && <Alert>{form.errorMessage}</Alert>}
        <EmailField {...form.fieldProps('email')} />
        <div ref={robotBox} className="empty:hidden" />
        <Button type="submit" className="w-full" isLoading={form.isPending}>
          {t('auth.forgotAction')}
        </Button>
      </form>
      <TextLink to="/login">{t('auth.backToLogin')}</TextLink>
    </>
  );
}
