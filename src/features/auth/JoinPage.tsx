import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useParams } from 'react-router';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { buttonClass } from '@/components/buttonClass';
import { Message } from '@/components/Message';
import { Spinner, StartupSpinner } from '@/components/Spinner';
import { TextAreaField, TextField } from '@/components/TextField';
import { checkInvite, joinWithInvite, logOut, type InviteInfo } from './api';
import { useAuth } from './authContext';
import { authErrorKey } from './authErrors';
import { EmailField } from './EmailField';
import { TextLink } from './TextLink';
import { useForm } from '@/lib/useForm';
import { validators } from '@/lib/validation';

export function JoinPage() {
  const { t } = useTranslation();
  const auth = useAuth();
  const { code = '' } = useParams();
  // Tells "just signed up here" apart from "was already signed in".
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const invite = useQuery({
    queryKey: ['invite', code],
    queryFn: () => checkInvite(code),
    // Signing up uses the invite, so a refetch would wrongly report it as invalid.
    staleTime: Infinity,
  });

  if (auth.status !== 'signedOut') {
    if (hasSubmitted) return <Navigate to="/" replace />;
    if (auth.status === 'loading') return <StartupSpinner />;
    return (
      <Message
        title={t('auth.joinTitle')}
        body={t('auth.alreadyLoggedIn')}
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/" className={buttonClass()}>
              {t('common.goHome')}
            </Link>
            <Button variant="secondary" onClick={logOut}>
              {t('common.logout')}
            </Button>
          </div>
        }
      />
    );
  }
  if (invite.isPending) return <Spinner />;
  if (invite.isError) {
    return (
      <Message
        title={t('common.somethingWrong')}
        body={t('common.checkConnection')}
        action={<Button onClick={() => void invite.refetch()}>{t('common.retry')}</Button>}
      />
    );
  }
  if (!invite.data) {
    return (
      <Message
        title={t('auth.joinInvalidTitle')}
        body={t('auth.joinInvalidBody')}
        action={
          <Link to="/login" className={buttonClass('secondary')}>
            {t('auth.haveAccount')}
          </Link>
        }
      />
    );
  }
  return <JoinForm code={code} invite={invite.data} onSubmitted={() => setHasSubmitted(true)} />;
}

interface JoinFormProps {
  code: string;
  invite: InviteInfo;
  onSubmitted: () => void;
}

/** A coach also tells the admin who they are; empty for a client. */
const COACH_FIELDS = {
  phone: validators.required,
  certification: validators.required,
  certification_number: validators.none,
  gym: validators.none,
  city: validators.none,
  bio: validators.none,
};

function JoinForm({ code, invite, onSubmitted }: JoinFormProps) {
  const { t, i18n } = useTranslation();
  const isCoach = invite.role === 'coach';
  const optional = (label: string) => t('auth.optionalLabel', { label });
  // A client's form has none of these fields, so nothing checks or sends them.
  const coachFields = (isCoach ? COACH_FIELDS : {}) as typeof COACH_FIELDS;
  const form = useForm({
    fields: {
      fullName: validators.required,
      email: validators.email,
      password: validators.newPassword,
      ...coachFields,
    },
    submit: ({ email, password, fullName, ...details }) => {
      onSubmitted();
      return joinWithInvite({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        inviteCode: code,
        locale: i18n.language,
        coach: isCoach ? details : undefined,
      });
    },
    errorKey: (error) => authErrorKey(error, 'signup'),
  });

  // Only when email confirmation is switched on in Supabase.
  if (form.result?.needsConfirmation) {
    return <Message title={t('auth.confirmEmailTitle')} body={t('auth.confirmEmailBody')} />;
  }

  return (
    <>
      <h1 className="text-3xl font-bold">{t('auth.joinTitle')}</h1>
      <p className="mt-2 mb-6 text-stone-600">
        {t(invite.role === 'coach' ? 'auth.joinWelcomeCoach' : 'auth.joinWelcome', {
          client: invite.client_name,
          coach: invite.coach_name,
        })}
      </p>
      <form onSubmit={form.onSubmit} noValidate className="space-y-5">
        {form.errorMessage && <Alert>{form.errorMessage}</Alert>}
        <TextField
          label={t('auth.fullName')}
          autoComplete="name"
          maxLength={80}
          defaultValue={invite.client_name}
          {...form.fieldProps('fullName')}
        />
        <EmailField {...form.fieldProps('email')} />
        <TextField
          label={t('auth.password')}
          hint={t('auth.passwordHint')}
          type="password"
          dir="ltr"
          autoComplete="new-password"
          {...form.fieldProps('password')}
        />
        {isCoach && (
          <fieldset className="space-y-5 border-t border-stone-200 pt-5">
            <legend className="float-start mb-1 w-full font-bold">
              {t('auth.coachDetailsTitle')}
            </legend>
            <p className="clear-both text-sm text-stone-600">{t('auth.coachDetailsBody')}</p>
            <TextField
              label={t('auth.phone')}
              type="tel"
              dir="ltr"
              autoComplete="tel"
              maxLength={30}
              {...form.fieldProps('phone')}
            />
            <TextField
              label={t('auth.certification')}
              hint={t('auth.certificationHint')}
              maxLength={120}
              {...form.fieldProps('certification')}
            />
            <TextField
              label={optional(t('auth.certificationNumber'))}
              dir="auto"
              maxLength={60}
              {...form.fieldProps('certification_number')}
            />
            <TextField
              label={optional(t('auth.gym'))}
              maxLength={120}
              {...form.fieldProps('gym')}
            />
            <TextField
              label={optional(t('auth.city'))}
              autoComplete="address-level2"
              maxLength={80}
              {...form.fieldProps('city')}
            />
            <TextAreaField
              label={optional(t('auth.bio'))}
              hint={t('auth.bioHint')}
              dir="auto"
              maxLength={1000}
              {...form.fieldProps('bio')}
            />
          </fieldset>
        )}
        <Button type="submit" className="w-full" isLoading={form.isPending}>
          {t('auth.joinAction')}
        </Button>
      </form>
      <TextLink to="/login">{t('auth.haveAccount')}</TextLink>
    </>
  );
}
