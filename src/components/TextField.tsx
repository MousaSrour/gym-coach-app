import { useId, type ComponentProps } from 'react';

interface TextFieldProps extends ComponentProps<'input'> {
  label: string;
  hint?: string;
  error?: string;
}

export function TextField({ label, hint, error, className = '', ...props }: TextFieldProps) {
  const id = useId();
  const message = error ?? hint;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={message ? `${id}-message` : undefined}
        className={`min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-base outline-brand-700 focus-visible:outline-2 aria-invalid:border-red-600 ${className}`}
        {...props}
      />
      {message && (
        <p id={`${id}-message`} className={`text-sm ${error ? 'text-red-700' : 'text-stone-600'}`}>
          {message}
        </p>
      )}
    </div>
  );
}
