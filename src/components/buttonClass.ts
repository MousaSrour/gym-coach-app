const VARIANTS = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800',
  secondary: 'border border-stone-300 bg-white text-stone-900 hover:bg-stone-100',
  danger: 'bg-red-700 text-white hover:bg-red-800',
} as const;

export type ButtonVariant = keyof typeof VARIANTS;

/** Shared by <Button> and by links that look like buttons. */
export const buttonClass = (variant: ButtonVariant = 'primary') =>
  `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 disabled:opacity-60 ${VARIANTS[variant]}`;
