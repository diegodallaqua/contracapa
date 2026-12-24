import { useId } from 'react';
import { CONTROL_CLASSES } from './control-classes';
import { Icon } from './icon';

interface SearchFieldProps {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
}

/** Searches while the reader types, so it does not belong to a form. */
export function SearchField({ label, placeholder, value, onChange }: SearchFieldProps) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-md">
        {label}
      </label>
      <div className="relative flex items-center">
        <Icon
          name="search"
          className="pointer-events-none absolute left-4 size-5 text-on-surface-muted"
        />
        <input
          id={id}
          type="search"
          maxLength={100}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`min-h-12 py-2 pr-4 pl-11 text-body-md ${CONTROL_CLASSES}`}
        />
      </div>
    </div>
  );
}
