import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Message } from '@/components/Message';
import { StepHeading } from '@/components/StepHeading';
import { TextField } from '@/components/TextField';
import { useForm } from '@/lib/useForm';
import { validators } from '@/lib/validation';
import { signUpAsCoach } from './api';
import { authErrorKey } from './authErrors';
import { CoachFields } from './CoachFields';
import { coachFields } from './coachRules';
import { EmailField } from './EmailField';
import { PaymentPreview } from './PaymentPreview';
import { PlanPrice } from './PlanPrice';
import { PLANS, type Plan } from './plans';
import { RadioCard } from './RadioCard';
import { TextLink } from './TextLink';
import { useRobotCheck } from './useRobotCheck';

const ACCOUNT_FIELDS = {
  fullName: validators.required,
  email: validators.email,
  password: validators.newPassword,
  ...coachFields,
};

type Account = Record<keyof typeof ACCOUNT_FIELDS, string>;

/** A coach signs up without an invite: plan, details, payment. Saved only at the end. */
export function CoachSignUpPage() {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [plan, setPlan] = useState<Plan>(PLANS[1]);
  const [account, setAccount] = useState<Account>();
  const titles = [t('signup.planStep'), t('signup.detailsStep'), t('signup.paymentStep')];

  return (
    <>
      <h1 className="text-3xl font-bold">{t('signup.title')}</h1>
      <p className="mt-2 mb-6 text-stone-600">{t('signup.intro')}</p>
      <div className="space-y-6">
        <StepHeading key={index} index={index} total={titles.length} title={titles[index]!} />
        {index === 0 && <PlanStep plan={plan} onChange={setPlan} onNext={() => setIndex(1)} />}
        {index === 1 && (
          <AccountStep
            account={account}
            onBack={() => setIndex(0)}
            onNext={(values) => {
              setAccount(values);
              setIndex(2);
            }}
          />
        )}
        {index === 2 && account && (
          <PaymentStep
            plan={plan}
            account={account}
            onChangePlan={() => setIndex(0)}
            onBack={() => setIndex(1)}
          />
        )}
      </div>
      <TextLink to="/login">{t('auth.haveAccount')}</TextLink>
    </>
  );
}

interface PlanStepProps {
  plan: Plan;
  onChange: (plan: Plan) => void;
  onNext: () => void;
}

function PlanStep({ plan, onChange, onNext }: PlanStepProps) {
  const { t } = useTranslation();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onNext();
      }}
      className="space-y-6"
    >
      <fieldset>
        <legend className="sr-only">{t('signup.planStep')}</legend>
        <div className="grid gap-3">
          {PLANS.map((option) => (
            <RadioCard
              key={option.id}
              name="plan"
              value={option.id}
              checked={option.id === plan.id}
              onChange={() => onChange(option)}
            >
              <PlanPrice plan={option} />
            </RadioCard>
          ))}
        </div>
      </fieldset>
      <section>
        <h3 className="mb-2 font-medium">{t('signup.includes')}</h3>
        <ul className="space-y-2">
          {(['plans', 'library', 'history', 'invite'] as const).map((feature) => (
            <li key={feature} className="flex gap-2">
              <span className="text-brand-700">
                <Icon name="check" />
              </span>
              {t(`signup.features.${feature}`)}
            </li>
          ))}
        </ul>
      </section>
      <Button type="submit" className="w-full">
        {t('common.next')}
      </Button>
      <p className="text-center text-sm text-stone-600">{t('signup.pilotInvite')}</p>
    </form>
  );
}

interface AccountStepProps {
  account: Account | undefined;
  onBack: () => void;
  onNext: (account: Account) => void;
}

function AccountStep({ account, onBack, onNext }: AccountStepProps) {
  const { t } = useTranslation();
  const form = useForm({
    fields: ACCOUNT_FIELDS,
    submit: (values) => Promise.resolve(values),
    onSuccess: onNext,
  });
  return (
    <form onSubmit={form.onSubmit} noValidate className="space-y-5">
      <TextField
        label={t('auth.fullName')}
        autoComplete="name"
        maxLength={80}
        defaultValue={account?.fullName}
        {...form.fieldProps('fullName')}
      />
      <EmailField defaultValue={account?.email} {...form.fieldProps('email')} />
      <TextField
        label={t('auth.password')}
        hint={t('auth.passwordHint')}
        type="password"
        dir="ltr"
        autoComplete="new-password"
        defaultValue={account?.password}
        {...form.fieldProps('password')}
      />
      <CoachFields fieldProps={form.fieldProps} defaults={account} />
      <div className="flex gap-3">
        <Button variant="secondary" onClick={onBack}>
          {t('common.back')}
        </Button>
        <Button type="submit" className="flex-1">
          {t('common.next')}
        </Button>
      </div>
    </form>
  );
}

interface PaymentStepProps {
  plan: Plan;
  account: Account;
  onChangePlan: () => void;
  onBack: () => void;
}

function PaymentStep({ plan, account, onChangePlan, onBack }: PaymentStepProps) {
  const { t, i18n } = useTranslation();
  const { robotBox, checkRobot } = useRobotCheck();
  const form = useForm({
    fields: {},
    submit: async () => {
      const { email, password, fullName, ...coach } = account;
      return signUpAsCoach({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        locale: i18n.language,
        plan: plan.id,
        coach,
        captchaToken: await checkRobot(),
      });
    },
    errorKey: authErrorKey,
  });

  // Only when email confirmation is switched on in Supabase. Otherwise the new
  // session takes the coach to the screen that says who approves the account.
  if (form.result?.needsConfirmation) {
    return <Message title={t('auth.confirmEmailTitle')} body={t('auth.confirmEmailBody')} />;
  }

  return (
    <form onSubmit={form.onSubmit} noValidate className="space-y-6">
      <section
        aria-label={t('signup.summary')}
        className="space-y-3 rounded-xl border border-stone-200 bg-white p-4"
      >
        <PlanPrice plan={plan} />
        <Button variant="secondary" onClick={onChangePlan} disabled={form.isPending}>
          {t('signup.change')}
        </Button>
      </section>
      <PaymentPreview />
      {form.errorMessage && <Alert>{form.errorMessage}</Alert>}
      <div ref={robotBox} className="empty:hidden" />
      <div className="flex gap-3">
        <Button variant="secondary" onClick={onBack} disabled={form.isPending}>
          {t('common.back')}
        </Button>
        <Button type="submit" className="flex-1" isLoading={form.isPending}>
          {t('signup.finish')}
        </Button>
      </div>
    </form>
  );
}
