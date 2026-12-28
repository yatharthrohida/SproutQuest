import { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { getLocalDateString } from '../services/api';

const DAY_MS = 24 * 60 * 60 * 1000;

function shiftDate(date, offset) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset, 12);
}

export default function DashboardActivity({ dailyActivity = [], isLoading = false, error = '' }) {
  const today = useMemo(() => new Date(getLocalDateString() + 'T12:00:00'), []);
  const days = useMemo(() => {
    const activityMap = new Map((dailyActivity || []).map((item) => [item.date, Number(item.completed) || 0]));
    return Array.from({ length: 56 }, (_, index) => {
      const date = shiftDate(today, index - 55);
      const key = getLocalDateString(date);
      return { date, key, count: activityMap.get(key) || 0 };
    });
  }, [dailyActivity, today]);
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const activeDays = days.filter((day) => day.count > 0).length;

  return (
    <section className="min-w-0 rounded-[18px] border border-[var(--sq-border)] bg-[var(--sq-surface)] p-4 shadow-[var(--sq-shadow-soft)]" aria-label="Eight week activity">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]"><Activity size={17}/></span><div><h2 className="font-display text-base font-bold text-[var(--sq-text)]">Activity</h2><p className="text-xs text-[var(--sq-muted)]">Last 8 weeks</p></div></div>
        <div className="text-right"><p className="text-lg font-bold tabular-nums text-[var(--sq-text)]">{total}</p><p className="text-xs text-[var(--sq-muted)]">check-ins</p></div>
      </div>
      {error ? <p role="alert" className="rounded-lg bg-[var(--sq-surface-subtle)] p-3 text-sm text-[var(--sq-error)]">{error}</p> : isLoading ? <div className="h-[92px] animate-pulse rounded-lg bg-[var(--sq-surface-subtle)]" aria-busy="true" /> : dailyActivity.length === 0 ? <p className="py-5 text-center text-sm text-[var(--sq-muted)]">Your activity will appear here as you complete habits.</p> : (
        <>
          <div className="grid grid-flow-col grid-rows-7 gap-1.5" role="img" aria-label={`${activeDays} active days and ${total} habit completions in the last eight weeks`}>
            {days.map(({ key, date, count }) => {
              const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
              return <span key={key} title={`${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}: ${count} completions`} className={`aspect-square w-full rounded-[3px] border border-[var(--sq-border)]/50 sq-heat-${level}`} />;
            })}
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-[var(--sq-muted)]"><span>{activeDays} active days</span><span className="flex items-center gap-1.5">Less <i className="h-2.5 w-2.5 rounded-[2px] sq-heat-0"/><i className="h-2.5 w-2.5 rounded-[2px] sq-heat-2"/><i className="h-2.5 w-2.5 rounded-[2px] sq-heat-4"/> More</span></div>
        </>
      )}
    </section>
  );
}
