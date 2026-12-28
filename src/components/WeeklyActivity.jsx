import { CalendarDays } from 'lucide-react';

export default function WeeklyActivity({ weeklyActivity = [], isLoading = false, error = '' }) {
  const hasWeek = Array.isArray(weeklyActivity) && weeklyActivity.length === 7;
  const totalCompleted = hasWeek ? weeklyActivity.reduce((sum, day) => sum + Number(day.completed || 0), 0) : 0;
  const totalPossible = hasWeek ? weeklyActivity.reduce((sum, day) => sum + Number(day.total || 0), 0) : 0;
  const weeklyPercent = totalPossible > 0 ? Math.min(100, Math.round((totalCompleted / totalPossible) * 100)) : 0;

  return (
    <section aria-label="Weekly tracker" className="rounded-[18px] border border-[var(--sq-border)] bg-[var(--sq-surface)] p-4 shadow-[var(--sq-shadow-soft)]">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]"><CalendarDays size={17}/></span>
          <div><h2 className="font-display text-base font-bold text-[var(--sq-text)]">Weekly tracker</h2><p className="text-xs text-[var(--sq-muted)]">Your habit rhythm</p></div>
        </div>
        <div className="text-right"><p className="text-lg font-bold tabular-nums text-[var(--sq-text)]">{isLoading ? '—' : `${weeklyPercent}%`}</p><p className="text-xs text-[var(--sq-muted)]">complete</p></div>
      </div>
      {error ? <p role="alert" className="rounded-lg bg-[var(--sq-surface-subtle)] p-3 text-sm text-[var(--sq-error)]">{error}</p> : isLoading ? <div className="h-20 animate-pulse rounded-lg bg-[var(--sq-surface-subtle)]" aria-busy="true"/> : !hasWeek ? <p className="py-4 text-center text-sm text-[var(--sq-muted)]">Your weekly tracker will appear once activity is available.</p> : <>
        <div className="grid grid-cols-7 gap-2">
          {weeklyActivity.map((entry) => {
            const completed = Number(entry.completed || 0);
            const total = Number(entry.total || 0);
            const ratio = total > 0 ? Math.min(1, completed / total) : 0;
            return <div key={entry.day} className={`flex min-w-0 flex-col items-center rounded-xl border px-1 py-2 ${entry.isToday ? 'border-[var(--sq-accent)] bg-[var(--sq-surface-subtle)]' : 'border-[var(--sq-border)] bg-[var(--sq-bg)]'}`}>
              <div className="flex h-14 w-full items-end justify-center rounded-lg bg-[var(--sq-surface-subtle)] p-1">
                <div className="w-full rounded-md bg-[var(--sq-accent)] transition-all" style={{ height: `${completed > 0 ? Math.max(8, ratio * 100) : 3}%` }}/>
              </div>
              <span className="mt-1.5 text-xs font-semibold text-[var(--sq-text)]">{entry.day}</span>
              <span className="text-[11px] tabular-nums text-[var(--sq-muted)]">{completed}/{total}</span>
            </div>;
          })}
        </div>
        <p className="mt-3 text-xs text-[var(--sq-muted)]">{totalCompleted} of {totalPossible} habit check-ins this week</p>
      </>}
    </section>
  );
}
