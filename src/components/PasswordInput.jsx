import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

export default function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = '••••••••',
  error,
  autoComplete,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="block font-semibold text-sm text-[var(--sq-burgundy)] mb-1.5"
      >
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--sq-dusty-rose)]">
          <Lock className="w-4 h-4" />
        </span>

        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          className={`w-full pl-10 pr-11 py-2.5 rounded-2xl bg-[var(--sq-ivory)]/75 border text-sm text-[var(--sq-text)] placeholder:text-[var(--sq-text-muted)]/60 transition-colors focus:outline-none focus:bg-[var(--sq-cream)] ${
            error
              ? 'border-[var(--sq-error)] focus:border-[var(--sq-error)]'
              : 'border-[var(--sq-border)] focus:border-[var(--sq-burgundy)]'
          }`}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[var(--sq-text-muted)] hover:text-[var(--sq-burgundy)] hover:bg-[var(--sq-blush)]/40 transition-colors cursor-pointer"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {error && (
        <p className="mt-1 text-xs font-medium text-[var(--sq-error)]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
