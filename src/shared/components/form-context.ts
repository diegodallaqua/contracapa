import { createContext, use, useId } from 'react';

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

export interface ControlOptions {
  name: string;
  hint?: string;
  /** Most fields are, so only the optional ones say something about it. */
  required?: boolean;
}

/** Connects a control to its label, to its hint and to the error of the form it belongs to. */
export function useControl({ name, hint, required = true }: ControlOptions) {
  const { error, errorId } = useFormState();
  const id = useId();
  const isInvalid = error?.field === name;
  const descriptions = [hint && `${id}-hint`, isInvalid && errorId].filter(Boolean);

  return {
    id,
    name,
    required,
    'aria-invalid': isInvalid || undefined,
    'aria-describedby': descriptions.join(' ') || undefined,
  };
}
