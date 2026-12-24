import { useId, useState, type ComponentProps, type ReactNode } from 'react';
import { CONTROL_CLASSES } from './control-classes';
import { useFormState } from './form-context';
import { Icon } from './icon';

/** Connects a control to its label, to its hint and to the error of the form it belongs to. */
function useControl({ name, hint, required = true }: Omit<FieldProps, 'label'>) {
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

interface FieldProps {
  label: string;
  name: string;
  hint?: string;
  /** Most fields are, so only the optional ones say something about it. */
  required?: boolean;
}

function FieldLayout({
  id,
  label,
  hint,
  children,
}: Pick<FieldProps, 'label' | 'hint'> & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-md">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-label-sm text-on-surface-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

type TextFieldProps = FieldProps & Omit<ComponentProps<'input'>, keyof FieldProps | 'id'>;

/** Numbers use the monospaced font reserved for pages. */
export function TextField({
  label,
  name,
  hint,
  required,
  type = 'text',
  className = '',
  ...props
}: TextFieldProps) {
  const control = useControl({ name, hint, required });
  const typography = type === 'number' ? 'font-mono text-mono-sm tabular-nums' : 'text-body-md';

  return (
    <FieldLayout id={control.id} label={label} hint={hint}>
      <input
        type={type}
        inputMode={type === 'number' ? 'numeric' : undefined}
        className={`min-h-11 px-4 py-2 ${CONTROL_CLASSES} ${typography} ${className}`}
        {...props}
        {...control}
      />
    </FieldLayout>
  );
}

export function PasswordField({
  label,
  name,
  hint,
  required,
  ...props
}: Omit<TextFieldProps, 'type'>) {
  const control = useControl({ name, hint, required });
  const [isVisible, setIsVisible] = useState(false);

  return (
    <FieldLayout id={control.id} label={label} hint={hint}>
      <div className="relative flex items-center">
        <input
          type={isVisible ? 'text' : 'password'}
          className={`min-h-11 py-2 pr-12 pl-4 text-body-md ${CONTROL_CLASSES}`}
          {...props}
          {...control}
        />
        <button
          type="button"
          aria-label={isVisible ? 'Ocultar senha' : 'Mostrar senha'}
          onClick={() => setIsVisible(!isVisible)}
          className="absolute right-0.5 inline-flex size-11 items-center justify-center rounded text-on-surface-muted transition-colors hover:text-on-surface"
        >
          <Icon name={isVisible ? 'visibility_off' : 'visibility'} />
        </button>
      </div>
    </FieldLayout>
  );
}

type TextAreaFieldProps = FieldProps & Omit<ComponentProps<'textarea'>, keyof FieldProps | 'id'>;

export function TextAreaField({
  label,
  name,
  hint,
  required,
  rows = 4,
  ...props
}: TextAreaFieldProps) {
  const control = useControl({ name, hint, required });

  return (
    <FieldLayout id={control.id} label={label} hint={hint}>
      <textarea
        rows={rows}
        className={`p-4 text-body-md ${CONTROL_CLASSES}`}
        {...props}
        {...control}
      />
    </FieldLayout>
  );
}

type SelectFieldProps = FieldProps & Omit<ComponentProps<'select'>, keyof FieldProps | 'id'>;

export function SelectField({ label, name, hint, required, children, ...props }: SelectFieldProps) {
  const control = useControl({ name, hint, required });

  return (
    <FieldLayout id={control.id} label={label} hint={hint}>
      <select
        className={`min-h-11 px-4 py-2 text-body-md ${CONTROL_CLASSES}`}
        {...props}
        {...control}
      >
        {children}
      </select>
    </FieldLayout>
  );
}
