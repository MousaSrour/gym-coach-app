import { useMutation } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { LoadError } from '@/components/LoadError';
import { StartupSpinner } from '@/components/Spinner';
import { TextField } from '@/components/TextField';
import { useForm } from '@/lib/useForm';
import { validators } from '@/lib/validation';
import { logOut } from './api';
import { authErrorKey } from './authErrors';
import {
  postponeSetup,
  sendCode,
  startSetup,
  useSecondStep,
  useSecondStepDone,
} from './secondStepApi';

interface SecondStepProps {
  userId: string;
  children: ReactNode;
}

/** Shows `children` once the admin has entered a code from their phone. */
export function SecondStep({ userId, children }: SecondStepProps) {
  const { t } = useTranslation();
  const status = useSecondStep(userId);
  const onDone = useSecondStepDone(userId);

  if (status.data?.step === 'done') return children;
  if (status.isPending) return <StartupSpinner />;
  return (
    <>
      {status.isError ? (
        <LoadError error={status.error} onRetry={status.refetch} />
      ) : status.data.step === 'code' ? (
        <>
          <h1 className="text-3xl font-bold">{t('secondStep.title')}</h1>
          <p className="mt-2 mb-6 text-stone-600">{t('secondStep.body')}</p>
          <CodeForm factorId={status.data.factorId} onDone={onDone} />
          <p className="mt-6 text-center text-sm text-stone-600">{t('secondStep.lost')}</p>
        </>
      ) : (
        <Setup onDone={onDone} />
      )}
      <Button variant="secondary" className="mt-4 w-full" onClick={logOut}>
        {t('common.logout')}
      </Button>
    </>
  );
}

function Setup({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  const setup = useMutation({ mutationFn: startSetup });

  if (!setup.data) {
    return (
      <>
        <h1 className="text-3xl font-bold">{t('secondStep.setupTitle')}</h1>
        <p className="mt-2 text-stone-600">{t('secondStep.setupBody')}</p>
        <p className="mt-2 mb-6 text-stone-600">{t('secondStep.setupApp')}</p>
        {setup.error && <Alert>{t(authErrorKey(setup.error))}</Alert>}
        <Button className="mt-4 w-full" isLoading={setup.isPending} onClick={() => setup.mutate()}>
          {t('secondStep.start')}
        </Button>
        <Button
          variant="secondary"
          className="mt-4 w-full"
          onClick={() => {
            postponeSetup();
            onDone();
          }}
        >
          {t('secondStep.later')}
        </Button>
      </>
    );
  }

  const { factorId, qrCode, secret, link } = setup.data;
  return (
    <>
      <h1 className="text-3xl font-bold">{t('secondStep.scanTitle')}</h1>
      <p className="mt-2 mb-4 text-stone-600">{t('secondStep.scanBody')}</p>
      <img
        src={qrCode}
        alt={t('secondStep.qrLabel')}
        className="mx-auto mb-4 size-52 rounded-xl border border-stone-200 bg-white p-3"
      />
      <p className="text-center">
        <a href={link} className="font-medium text-brand-800 underline">
          {t('secondStep.openApp')}
        </a>
      </p>
      <p className="mt-4 text-sm text-stone-600">{t('secondStep.manual')}</p>
      <code
        dir="ltr"
        className="mt-1 mb-6 block rounded-lg bg-stone-100 p-3 text-center break-all select-all"
      >
        {secret}
      </code>
      <CodeForm factorId={factorId} onDone={onDone} />
    </>
  );
}

function CodeForm({ factorId, onDone }: { factorId: string; onDone: () => void }) {
  const { t } = useTranslation();
  const form = useForm({
    fields: { code: validators.code },
    submit: ({ code }) => sendCode(factorId, code),
    onSuccess: onDone,
    errorKey: authErrorKey,
  });
  return (
    <form onSubmit={form.onSubmit} noValidate className="space-y-5">
      {form.errorMessage && <Alert>{form.errorMessage}</Alert>}
      <TextField
        label={t('secondStep.code')}
        dir="ltr"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={7}
        {...form.fieldProps('code')}
      />
      <Button type="submit" className="w-full" isLoading={form.isPending}>
        {t('secondStep.confirm')}
      </Button>
    </form>
  );
}
