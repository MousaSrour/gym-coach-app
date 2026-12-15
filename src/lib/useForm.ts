import { useMutation } from '@tanstack/react-query';
import { useState, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { dbErrorKey, type ErrorKey } from './errors';
import type { FieldError, Validator } from './validation';

type Values<Field extends string> = Record<Field, string>;
type Errors<Field extends string> = Partial<Record<Field, FieldError>>;

interface Options<Field extends string, Result> {
  fields: Record<Field, Validator>;
  /** Rules that involve several fields. Runs once every field is valid by itself. */
  validate?: (values: Values<Field>) => Errors<Field>;
  submit: (values: Values<Field>) => Promise<Result>;
  onSuccess?: (result: Result) => void;
  /** Translates a failed submission. Defaults to database errors. */
  errorKey?: (error: unknown) => ErrorKey;
}

/** Validation, submission and translated errors for every form in the app. */
export function useForm<Field extends string, Result>({
  fields,
  validate,
  submit,
  onSuccess,
  errorKey = dbErrorKey,
}: Options<Field, Result>) {
  const { t } = useTranslation();
  const [errors, setErrors] = useState<Errors<Field>>({});
  const mutation = useMutation({ mutationFn: submit, onSuccess });

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const names = Object.keys(fields) as Field[];
    const values = {} as Values<Field>;
    let nextErrors: Errors<Field> = {};
    for (const name of names) {
      const value = data.get(name);
      values[name] = typeof value === 'string' ? value : '';
      const error = fields[name](values[name]);
      if (error) nextErrors[name] = error;
    }
    if (validate && Object.keys(nextErrors).length === 0) nextErrors = validate(values);
    setErrors(nextErrors);

    const firstInvalid = names.find((name) => nextErrors[name]);
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    mutation.mutate(values);
  }

  const fieldProps = (name: Field) => {
    const error: FieldError | undefined = errors[name];
    return { name, error: error && t(error.key, { min: error.min, max: error.max }) };
  };

  return {
    onSubmit,
    fieldProps,
    isPending: mutation.isPending,
    isSuccess: mutation.isSuccess,
    result: mutation.data,
    errorMessage: mutation.error ? t(errorKey(mutation.error)) : null,
  };
}
