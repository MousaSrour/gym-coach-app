import { useId, type ComponentProps, type ReactNode } from 'react';

interface CheckboxFieldProps extends ComponentProps<'input'> {
  label: ReactNode;
  error?: string;
}

export function CheckboxField({ label, error, ...props }: CheckboxFieldProps) {
  const id = useId();
  return (
    <div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
        <input
          type="checkbox"
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="size-6 shrink-0 accent-brand-700 outline-brand-700 focus-visible:outline-2"
          {...props}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
