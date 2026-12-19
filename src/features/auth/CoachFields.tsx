import { useTranslation } from 'react-i18next';
import { TextAreaField, TextField } from '@/components/TextField';
import type { CoachField } from './coachRules';

interface CoachFieldsProps {
  fieldProps: (name: CoachField) => { name: string; error?: string };
  /** Answers from an earlier visit to this step. */
  defaults?: Partial<Record<CoachField, string>>;
}

/** The professional details of a coach, the same with and without an invite. */
export function CoachFields({ fieldProps, defaults = {} }: CoachFieldsProps) {
  const { t } = useTranslation();
  const optional = (label: string) => t('auth.optionalLabel', { label });
  const props = (name: CoachField) => ({ ...fieldProps(name), defaultValue: defaults[name] });
  return (
    <fieldset className="space-y-5 border-t border-stone-200 pt-5">
      <legend className="float-start mb-1 w-full font-bold">{t('auth.coachDetailsTitle')}</legend>
      <p className="clear-both text-sm text-stone-600">{t('auth.coachDetailsBody')}</p>
      <TextField
        label={t('auth.phone')}
        type="tel"
        dir="ltr"
        autoComplete="tel"
        maxLength={30}
        {...props('phone')}
      />
      <TextField
        label={t('auth.certification')}
        hint={t('auth.certificationHint')}
        maxLength={120}
        {...props('certification')}
      />
      <TextField
        label={optional(t('auth.certificationNumber'))}
        dir="auto"
        maxLength={60}
        {...props('certification_number')}
      />
      <TextField label={optional(t('auth.gym'))} maxLength={120} {...props('gym')} />
      <TextField
        label={optional(t('auth.city'))}
        autoComplete="address-level2"
        maxLength={80}
        {...props('city')}
      />
      <TextAreaField
        label={optional(t('auth.bio'))}
        hint={t('auth.bioHint')}
        dir="auto"
        maxLength={1000}
        {...props('bio')}
      />
    </fieldset>
  );
}
