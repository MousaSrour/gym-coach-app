import { useMutation } from '@tanstack/react-query';
import { useState, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { authErrorKey } from './authErrors';
import type { FieldErrorKey, Validator } from './validation';

interface Options<Field extends string, Result> {
  fields: Record<Field, Validator>;
  submit: (values: Record<Field, string>) => Promise<Result>;
  action?: 'signup' | 'other';
}

/** Validation, submission and translated errors, shared by the auth forms. */
export function useAuthForm<Field extends string, Result>({
  fields,
  submit,
  action,
}: Options<Field, Result>) {
  const { t } = useTranslation();
  const [errors, setErrors] = useState<Partial<Record<Field, FieldErrorKey>>>({});
  const mutation = useMutation({ mutationFn: submit });

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {} as Record<Field, string>;
    const nextErrors: Partial<Record<Field, FieldErrorKey>> = {};
    for (const name of Object.keys(fields) as Field[]) {
      const value = data.get(name);
      values[name] = typeof value === 'string' ? value : '';
      const error = fields[name](values[name]);
      if (error) nextErrors[name] = error;
    }
    setErrors(nextErrors);

    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      form.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    mutation.mutate(values);
  }

  const fieldProps = (name: Field) => {
    const error: FieldErrorKey | undefined = errors[name];
    return { name, error: error && t(error) };
  };

  return {
    onSubmit,
    fieldProps,
    isPending: mutation.isPending,
    isSuccess: mutation.isSuccess,
    result: mutation.data,
    errorMessage: mutation.error ? t(authErrorKey(mutation.error, action)) : null,
  };
}
