import type { ReactNode } from 'react';
import type { FieldError, Validator } from '@/lib/validation';
import type { Draft } from './draft';

/** What every step gets: the answers so far, and the name and error of each field. */
export interface StepProps {
  draft: Draft;
  fieldProps: (name: string) => { name: string; error: string | undefined };
  hasConsent: boolean;
}

export interface StepDefinition {
  name: 'about' | 'training' | 'health' | 'declaration';
  fields: Record<string, Validator>;
  validate?: (values: Record<string, string>) => Record<string, FieldError>;
  Questions: (props: StepProps) => ReactNode;
}
