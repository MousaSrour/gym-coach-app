import type { ComponentProps } from 'react';
import { Field, type FieldProps } from './Field';

export function TextField({ label, hint, error, ...props }: FieldProps & ComponentProps<'input'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => <input {...control} {...props} />}
    </Field>
  );
}

export function NumberField(props: FieldProps & ComponentProps<'input'>) {
  return <TextField type="number" inputMode="numeric" min={0} {...props} />;
}

export function TextAreaField({
  label,
  hint,
  error,
  ...props
}: FieldProps & ComponentProps<'textarea'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {({ className, ...control }) => (
        <textarea rows={3} className={`${className} py-3`} {...control} {...props} />
      )}
    </Field>
  );
}

export function SelectField({
  label,
  hint,
  error,
  ...props
}: FieldProps & ComponentProps<'select'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => <select {...control} {...props} />}
    </Field>
  );
}
