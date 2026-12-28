import { Award, LockKeyhole, Trophy } from 'lucide-react';
import { MILESTONES } from '../pages/Achievements';

function evaluate(progress) {
  return MILESTONES.map((milestone) => {
    const current = milestone.value(progress);
    return {
      ...milestone,
      current,
      earned: current >= milestone.target,
      percentage: Math.min(100, Math.round((current / milestone.target) * 100)),
      remaining: Math.max(0, milestone.target - current),
    };
  });
}

export function NextUnlock({ progress, isLoading, error }) {
  const next = evaluate(progress).filter((item) => !item.earned)
    .sort((a, b) => (a.remaining / a.target) - (b.remaining / b.target))[0];
  return (
    <section className="rounded-[18px] border border-[var(--sq-border)] bg-[var(--sq-surface)] p-4 shadow-[var(--sq-shadow-soft)]">
      <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--sq-gold-soft)] text-[var(--sq-coins)]"><LockKeyhole size={17}/></span><div><h2 className="font-display text-base font-bold text-[var(--sq-text)]">Next unlock</h2><p className="text-xs text-[var(--sq-muted)]">Your next achievement</p></div></div>
      {error ? <p role="alert" className="mt-3 text-sm text-[var(--sq-error)]">{error}</p> : isLoading ? <div className="mt-3 h-16 animate-pulse rounded-lg bg-[var(--sq-surface-subtle)]" aria-busy="true"/> : next ? <div className="mt-3">
        <div className="flex items-center justify-between gap-2"><h3 className="font-semibold text-[var(--sq-text)]">{next.name}</h3><span className="text-xs font-bold text-[var(--sq-coins)]">{next.percentage}%</span></div>
        <p className="mt-1 text-xs text-[var(--sq-muted)]">{next.remaining.toLocaleString()} {next.unit} to go</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--sq-surface-subtle)]"><div className="h-full rounded-full bg-[var(--sq-coins)]" style={{width:`${next.percentage}%`}}/></div>
      </div> : <p className="mt-3 text-sm text-[var(--sq-accent)]">Every achievement earned. Incredible work.</p>}
    </section>
  );
}

export function AchievementSummary({ progress, isLoading, error }) {
  const earned = evaluate(progress).filter((item) => item.earned);
  return (
    <section className="min-w-0 rounded-[18px] border border-[var(--sq-border)] bg-[var(--sq-surface)] p-4 shadow-[var(--sq-shadow-soft)]">
      <div className="mb-3 flex items-center justify-between gap-2"><div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--sq-gold-soft)] text-[var(--sq-coins)]"><Trophy size={17}/></span><div><h2 className="font-display text-base font-bold text-[var(--sq-text)]">Achievements</h2><p className="text-xs text-[var(--sq-muted)]">Earned milestones</p></div></div><span className="text-sm font-bold tabular-nums text-[var(--sq-text)]">{isLoading ? '—' : `${earned.length}/${MILESTONES.length}`}</span></div>
      {error ? <p role="alert" className="text-sm text-[var(--sq-error)]">{error}</p> : isLoading ? <div className="h-16 animate-pulse rounded-lg bg-[var(--sq-surface-subtle)]" aria-busy="true"/> : earned.length === 0 ? <p className="py-4 text-center text-sm text-[var(--sq-muted)]">Your first milestone will appear here when you earn it.</p> : <ul className="grid gap-2 sm:grid-cols-2">{earned.slice(0,4).map((item) => {
        const Icon = item.icon || Award;
        return <li key={item.id} className="flex min-w-0 items-center gap-2 rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] px-3 py-2"><Icon size={17} className="shrink-0 text-[var(--sq-coins)]"/><span className="min-w-0 truncate text-sm font-semibold text-[var(--sq-text)]">{item.name}</span></li>;
      })}</ul>}
    </section>
  );
}
