import Sidebar from './Sidebar';

export default function PageLayout({ eyebrow, title, description, action, children }) {
  return (
    <div className="sq-page-backdrop flex min-h-screen overflow-x-hidden text-[var(--sq-text)]">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-9 lg:py-8 md:pb-8">
        <div className="mx-auto max-w-[1320px] space-y-7">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl">
              <div className="sq-eyebrow mb-2 inline-flex items-center rounded-full border border-[var(--sq-sage)]/45 bg-[var(--sq-sage-soft)] px-3 py-1.5">{eyebrow}</div>
              <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--sq-burgundy)] sm:text-4xl">{title}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--sq-text-muted)]">{description}</p>
            </div>
            {action}
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
