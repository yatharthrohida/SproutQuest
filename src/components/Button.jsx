import { forwardRef } from 'react';

const VARIANTS = {
  primary: 'border border-[var(--sq-accent)] bg-[var(--sq-accent)] text-[var(--sq-accent-contrast)] hover:brightness-95',
  secondary: 'border border-[var(--sq-border)] bg-[var(--sq-surface)] text-[var(--sq-text)] hover:bg-[var(--sq-surface-subtle)]',
  ghost: 'border border-transparent bg-transparent text-[var(--sq-muted)] hover:bg-[var(--sq-surface-subtle)] hover:text-[var(--sq-text)]',
  danger: 'border border-[var(--sq-error)]/30 bg-[var(--sq-error)]/10 text-[var(--sq-error)] hover:bg-[var(--sq-error)]/15',
};

const SIZES = {
  sm: 'min-h-9 px-3 text-sm',
  md: 'min-h-11 px-4 text-sm',
  lg: 'min-h-12 px-5 text-base',
};

const Button = forwardRef(function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...props
}, ref) {
  return (
    <button
      ref={ref}
      type={type}
      className={[
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold',
        'transition-colors duration-150 focus-visible:outline focus-visible:outline-2',
        'focus-visible:outline-offset-2 focus-visible:outline-[var(--sq-accent)]',
        'disabled:cursor-not-allowed disabled:opacity-55',
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </button>
  );
});

export default Button;
