import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

export default function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = 'Enter your password',
  error,
  autoComplete,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-[var(--sq-text)]">
        {label}
      </label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sq-muted)]" aria-hidden="true" />
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? id + '-error' : undefined}
          className={[
            'min-h-11 w-full rounded-xl border bg-[var(--sq-surface)] py-2.5 pl-10 pr-12',
            'text-sm text-[var(--sq-text)] placeholder:text-[var(--sq-muted)]/80',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sq-accent)]',
            error ? 'border-[var(--sq-error)]' : 'border-[var(--sq-border)]',
          ].join(' ')}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-2 top-1/2 grid min-h-9 min-w-9 -translate-y-1/2 place-items-center rounded-lg text-[var(--sq-muted)] hover:bg-[var(--sq-surface-subtle)] hover:text-[var(--sq-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--sq-accent)]"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && (
        <p id={id + '-error'} className="text-sm text-[var(--sq-error)]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
