import { useId } from 'react';

export default function Input({
  id,
  label,
  hint,
  error,
  className = '',
  wrapperClassName = '',
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const hintId = hint ? inputId + '-hint' : undefined;
  const errorId = error ? inputId + '-error' : undefined;

  return (
    <div className={['grid gap-1.5', wrapperClassName].join(' ')}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-[var(--sq-text)]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={[
          'min-h-11 w-full rounded-xl border border-[var(--sq-border)]',
          'bg-[var(--sq-surface)] px-3 text-sm text-[var(--sq-text)]',
          'placeholder:text-[var(--sq-muted)]/80',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
          'focus-visible:outline-[var(--sq-accent)]',
          error ? 'border-[var(--sq-error)]' : '',
          className,
        ].join(' ')}
        aria-invalid={Boolean(error)}
        aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
        {...props}
      />
      {hint && <p id={hintId} className="text-sm text-[var(--sq-muted)]">{hint}</p>}
      {error && <p id={errorId} className="text-sm text-[var(--sq-error)]" role="alert">{error}</p>}
    </div>
  );
}
