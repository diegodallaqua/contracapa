import { useId, useState, type FormEvent, type ReactNode } from 'react';
import type { z } from 'zod';
import { ApiError, messageOf } from '../api/http-client';
import { Button } from './button';
import { FormContext, useFormState, type FormError } from './form-context';

interface FormProps<Schema extends z.ZodType> {
  schema: Schema;
  onSubmit: (values: z.output<Schema>) => Promise<void>;
  className?: string;
  children: ReactNode;
}

/**
 * Validates the fields with Zod before calling `onSubmit`. Problems found here or by the API are
 * shown one at a time, with the focus on the field that needs attention.
 */
export function Form<Schema extends z.ZodType>({
  schema,
  onSubmit,
  className = 'flex flex-col gap-4',
  children,
}: FormProps<Schema>) {
  const [failure, setFailure] = useState<{ schema: Schema; error: FormError }>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const errorId = useId();
  // A form may change its schema, like the one that signs up and logs in. Old errors do not apply.
  const error = failure?.schema === schema ? failure.error : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const form = event.currentTarget;
    const showError = (nextError: FormError) => {
      setFailure({ schema, error: nextError });
      if (nextError.field) focusField(form, nextError.field);
    };

    const result = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) {
      const [issue] = result.error.issues;
      showError({ message: issue?.message ?? '', field: issue?.path[0]?.toString() });
      return;
    }

    setFailure(undefined);
    setIsSubmitting(true);
    try {
      await onSubmit(result.data);
    } catch (cause) {
      showError(toFormError(cause));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <FormContext value={{ error, errorId, isSubmitting }}>
      <form noValidate onSubmit={handleSubmit} className={className}>
        {children}
      </form>
    </FormContext>
  );
}

function focusField(form: HTMLFormElement, name: string): void {
  const field = form.elements.namedItem(name);
  if (field instanceof HTMLElement) field.focus();
}

function toFormError(cause: unknown): FormError {
  const [invalidField] = cause instanceof ApiError ? Object.entries(cause.fields) : [];

  return invalidField
    ? { field: invalidField[0], message: invalidField[1] }
    : { message: messageOf(cause) };
}

export function FormErrorMessage() {
  const { error, errorId } = useFormState();
  if (!error) return null;

  return (
    <p id={errorId} role="alert" className="text-label-md text-error">
      {error.message}
    </p>
  );
}

type SubmitButtonProps = Omit<Parameters<typeof Button>[0], 'type' | 'isLoading'>;

export function SubmitButton({ size = 'large', ...props }: SubmitButtonProps) {
  const { isSubmitting } = useFormState();
  return <Button {...props} size={size} type="submit" isLoading={isSubmitting} />;
}

interface FormActionsProps {
  submitLabel: string;
  onCancel: () => void;
  className?: string;
}

/** End of the forms that can be given up: the error, if there is one, and both buttons. */
export function FormActions({ submitLabel, onCancel, className = 'pt-2' }: FormActionsProps) {
  return (
    <>
      <FormErrorMessage />
      <footer className={`flex items-center justify-end gap-2 ${className}`}>
        <Button variant="neutral" onClick={onCancel}>
          Cancelar
        </Button>
        <SubmitButton>{submitLabel}</SubmitButton>
      </footer>
    </>
  );
}
