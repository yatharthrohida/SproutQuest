import { CalendarDays } from 'lucide-react';

const EMPTY_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
  day, completed: 0, total: 0, isToday: false,
}));

export default function WeeklyActivity({ weeklyActivity = EMPTY_WEEK }) {
  const days = Array.isArray(weeklyActivity) && weeklyActivity.length === 7 ? weeklyActivity : EMPTY_WEEK;
  const totalCompleted = days.reduce((sum, day) => sum + Number(day.completed || 0), 0);
  const totalPossible = days.reduce((sum, day) => sum + Number(day.total || 0), 0);
  const weeklyPercent = totalPossible > 0 ? Math.min(100, Math.round((totalCompleted / totalPossible) * 100)) : 0;

  return (
    <section aria-label="Weekly Activity" className="rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface)] p-4 shadow-[var(--sq-shadow-soft)] sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]"><CalendarDays size={18} /></div>
          <div><h2 className="text-lg font-semibold text-[var(--sq-text)]">Weekly activity</h2><p className="text-sm text-[var(--sq-muted)]">Your progress this week</p></div>
        </div>
        <div className="text-right"><p className="text-xl font-bold text-[var(--sq-text)]">{weeklyPercent}%</p><p className="text-sm text-[var(--sq-muted)]">This week</p></div>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {days.map((entry) => {
          const completed = Number(entry.completed || 0);
          const total = Number(entry.total || 0);
          const ratio = total > 0 ? Math.min(1, completed / total) : 0;
          return <div key={entry.day} className={`flex min-w-0 flex-col items-center rounded-xl border px-1.5 py-2 ${entry.isToday ? 'border-[var(--sq-accent)] bg-[var(--sq-surface-subtle)]' : 'border-[var(--sq-border)] bg-[var(--sq-surface)]'}`}>
            <div className="flex h-16 w-full items-end justify-center rounded-lg bg-[var(--sq-surface-subtle)] p-1">
              <div className="w-full rounded-md bg-[var(--sq-accent)] transition-all" style={{ height: `${Math.max(completed > 0 ? 8 : 3, ratio * 100)}%` }} />
            </div>
            <span className="mt-2 text-sm font-semibold text-[var(--sq-text)]">{entry.day}</span>
            <span className="text-sm text-[var(--sq-muted)]">{completed}/{total}</span>
          </div>;
        })}
      </div>
      <p className="mt-3 text-sm text-[var(--sq-muted)]">{totalCompleted} completed habits this week</p>
    </section>
  );
}
