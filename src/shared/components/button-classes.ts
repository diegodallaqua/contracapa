const VARIANTS = {
  primary: 'bg-primary text-on-primary hover:opacity-90',
  secondary: 'border border-primary bg-surface text-primary hover:bg-primary-container',
  neutral: 'border border-outline bg-surface text-on-surface hover:bg-surface-container',
  danger: 'bg-error text-on-error hover:opacity-90',
  /** For what only asks for the confirmation, which is where the full red belongs. */
  outlinedDanger: 'border border-error bg-surface text-error hover:bg-error/10',
  /** For the green cloth, where the green of the other ones would disappear. */
  onCover: 'border border-on-cover/60 text-on-cover hover:bg-on-cover/10',
};

const SIZES = {
  small: 'min-h-11 px-4 text-label-md',
  medium: 'min-h-11 px-4 text-label-lg',
  large: 'min-h-11 px-6 text-label-lg',
  extraLarge: 'min-h-12 px-6 text-label-lg',
};

export interface ButtonLook {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  className?: string;
}

/** Look of a button, for the elements that need to be something else, such as a link. */
export const buttonClasses = ({
  variant = 'primary',
  size = 'medium',
  className = '',
}: ButtonLook) =>
  `inline-flex items-center justify-center gap-1 rounded py-0.5 text-center transition aria-disabled:cursor-not-allowed aria-disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
