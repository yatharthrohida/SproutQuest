export default function Card({
  as: Component = 'section',
  padding = 'md',
  className = '',
  children,
  ...props
}) {
  const paddingClass = {
    none: '',
    sm: 'p-3 sm:p-4',
    md: 'p-4 sm:p-5',
    lg: 'p-5 sm:p-6',
  }[padding] || 'p-4 sm:p-5';

  return (
    <Component
      className={[
        'rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface)]',
        'shadow-[var(--sq-shadow-soft)]',
        paddingClass,
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </Component>
  );
}
