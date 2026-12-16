import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { useForm } from '@/lib/useForm';
import { useSaveMyAnswers } from './api';
import type { Draft } from './draft';
import { AboutStep } from './AboutStep';
import { DeclarationStep } from './DeclarationStep';
import { HealthStep } from './HealthStep';
import { aboutFields, checkHealth, declarationFields, healthFields, trainingFields } from './rules';
import type { StepDefinition } from './step';
import { TrainingStep } from './TrainingStep';

const STEPS: StepDefinition[] = [
  { name: 'about', fields: aboutFields, Questions: AboutStep },
  { name: 'training', fields: trainingFields, Questions: TrainingStep },
  { name: 'health', fields: healthFields, validate: checkHealth, Questions: HealthStep },
  { name: 'declaration', fields: declarationFields, Questions: DeclarationStep },
];

interface DetailsFormProps {
  /** Shown above the first step. */
  intro: ReactNode;
  initial?: Draft;
  /** The client agreed before and is only changing answers. */
  hasConsent?: boolean;
  /** Opens the last step: the answers are there, only the declaration is missing. */
  isDeclarationOnly?: boolean;
  onSaved?: () => void;
}

/** The questions in short steps. Nothing is saved before the last one. */
export function DetailsForm({
  intro,
  initial = {},
  hasConsent = false,
  isDeclarationOnly = false,
  onSaved,
}: DetailsFormProps) {
  const [draft, setDraft] = useState(initial);
  const [index, setIndex] = useState(isDeclarationOnly ? STEPS.length - 1 : 0);
  const save = useSaveMyAnswers();

  return (
    <div className="mx-auto max-w-lg">
      {index === 0 && intro}
      <StepForm
        // A fresh form per step, so no error carries over.
        key={index}
        index={index}
        draft={draft}
        hasConsent={hasConsent}
        onChange={(values) => setDraft((current) => ({ ...current, ...values }))}
        onBack={() => setIndex(index - 1)}
        onSubmit={async () => {
          if (index < STEPS.length - 1) return setIndex(index + 1);
          await save.mutateAsync(draft);
          onSaved?.();
        }}
      />
    </div>
  );
}

interface StepFormProps {
  index: number;
  draft: Draft;
  hasConsent: boolean;
  onChange: (values: Draft) => void;
  onBack: () => void;
  onSubmit: () => Promise<void>;
}

function StepForm({ index, draft, hasConsent, onChange, onBack, onSubmit }: StepFormProps) {
  const { t } = useTranslation();
  const heading = useRef<HTMLHeadingElement>(null);
  const { name, fields, validate, Questions } = STEPS[index]!;
  const form = useForm({ fields, validate, submit: onSubmit });
  const isLast = index === STEPS.length - 1;

  // Every next step starts at the top, also for screen readers.
  useEffect(() => {
    if (index === 0) return;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [index]);

  return (
    <form
      noValidate
      onSubmit={form.onSubmit}
      onChange={(event) => {
        const values = Object.fromEntries(new FormData(event.currentTarget)) as Draft;
        // An unticked checkbox is missing from the form data. The declaration is
        // about these answers, so changing one of them takes it back.
        const unticked = name === 'health' ? ['consent', 'declaration'] : ['declaration'];
        onChange({ ...Object.fromEntries(unticked.map((box) => [box, undefined])), ...values });
      }}
      className="space-y-6"
    >
      <div>
        <p className="text-sm text-stone-600">
          {t('details.step', { step: index + 1, total: STEPS.length })}
        </p>
        <div aria-hidden className="my-2 flex gap-1.5">
          {STEPS.map((step, position) => (
            <span
              key={step.name}
              className={`h-1.5 flex-1 rounded-full ${position <= index ? 'bg-brand-700' : 'bg-stone-200'}`}
            />
          ))}
        </div>
        <h2 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">
          {t(`details.steps.${name}`)}
        </h2>
      </div>
      <Questions draft={draft} fieldProps={form.fieldProps} hasConsent={hasConsent} />
      {form.errorMessage && <Alert>{form.errorMessage}</Alert>}
      <div className="flex gap-3">
        {index > 0 && (
          <Button variant="secondary" onClick={onBack} disabled={form.isPending}>
            {t('common.back')}
          </Button>
        )}
        <Button type="submit" className="flex-1" isLoading={form.isPending}>
          {t(isLast ? (hasConsent ? 'common.save' : 'details.finish') : 'common.next')}
        </Button>
      </div>
    </form>
  );
}
