import type { ComponentProps, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { Icon, type IconName } from './icon';

const VARIANTS = {
  primary: 'bg-primary text-on-primary hover:opacity-90',
  secondary: 'border border-primary bg-surface text-primary hover:bg-primary-container',
  neutral: 'border border-outline bg-surface text-on-surface hover:bg-surface-container',
  danger: 'bg-error text-on-error hover:opacity-90',
};

const SIZES = {
  small: 'min-h-11 px-4 text-label-md',
  medium: 'min-h-11 px-4 text-label-lg',
  large: 'min-h-11 px-6 text-label-lg',
  extraLarge: 'min-h-12 px-6 text-label-lg',
};

interface Appearance {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  icon?: IconName;
  className?: string;
  children: ReactNode;
}

const buttonClasses = ({
  variant = 'primary',
  size = 'medium',
  className = '',
}: Omit<Appearance, 'children'>) =>
  `inline-flex items-center justify-center gap-1 rounded py-0.5 text-center transition aria-disabled:cursor-not-allowed aria-disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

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
