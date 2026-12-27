export default function PageHeader({ eyebrow, title, description, action, className = '' }) {
  return (
    <header className={['flex flex-wrap items-end justify-between gap-4', className].join(' ')}>
      <div className="max-w-3xl">
        {eyebrow && (
          <p className="mb-2 text-sm font-medium text-[var(--sq-muted)]">{eyebrow}</p>
        )}
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--sq-text)] sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--sq-muted)]">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}
