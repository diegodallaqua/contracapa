import type { ComponentProps, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { buttonClasses, type ButtonLook } from './button-classes';
import { Icon, type IconName } from './icon';

interface Appearance extends ButtonLook {
  icon?: IconName;
  children: ReactNode;
}

const iconSize = (size: Appearance['size']) => (size === 'small' ? 'size-4.5' : 'size-5');

type ButtonProps = Appearance & ComponentProps<'button'> & { isLoading?: boolean };

export function Button({
  variant,
  size,
  icon,
  className,
  children,
  isLoading = false,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      aria-disabled={isLoading || undefined}
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {isLoading && <Icon name="progress_activity" className={`${iconSize(size)} animate-spin`} />}
      {icon && !isLoading && <Icon name={icon} className={iconSize(size)} />}
      {children}
    </button>
  );
}

/** A link that looks like a button, for actions that only take the reader to another page. */
export function ButtonLink({
  variant,
  size,
  icon,
  className,
  children,
  ...props
}: Appearance & LinkProps) {
  return (
    <Link className={buttonClasses({ variant, size, className })} {...props}>
      {icon && <Icon name={icon} className={iconSize(size)} />}
      {children}
    </Link>
  );
}
