import { createContext, use } from 'react';

export interface FormError {
  message: string;
  field?: string;
}

interface FormState {
  error: FormError | null;
  errorId: string;
  isSubmitting: boolean;
}

export const FormContext = createContext<FormState | null>(null);

export function useFormState(): FormState {
  const state = use(FormContext);
  if (!state) throw new Error('This component must be used inside a <Form>.');
  return state;
}
