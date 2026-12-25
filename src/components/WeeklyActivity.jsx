import { CalendarDays } from 'lucide-react';

const EMPTY_WEEK = [
  { day: 'Mon', completed: 0, total: 0, isToday: false },
  { day: 'Tue', completed: 0, total: 0, isToday: false },
  { day: 'Wed', completed: 0, total: 0, isToday: false },
  { day: 'Thu', completed: 0, total: 0, isToday: false },
  { day: 'Fri', completed: 0, total: 0, isToday: false },
  { day: 'Sat', completed: 0, total: 0, isToday: false },
  { day: 'Sun', completed: 0, total: 0, isToday: false },
];

export default function WeeklyActivity({ weeklyActivity = EMPTY_WEEK }) {
  const days =
    Array.isArray(weeklyActivity) && weeklyActivity.length === 7
      ? weeklyActivity
      : EMPTY_WEEK;

  const totalCompleted = days.reduce((sum, d) => sum + d.completed, 0);
  const totalPossible = days.reduce((sum, d) => sum + d.total, 0);
  const weeklyPercent =
    totalPossible > 0
      ? Math.min(100, Math.round((totalCompleted / totalPossible) * 100))
      : 0;

  return (
    <section
      aria-label="Weekly Activity"
      className="bg-[var(--sq-cream)] rounded-[24px] border border-[var(--sq-border)] p-4 sm:p-5 shadow-[var(--sq-shadow-card)]"
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[var(--sq-blush)]/45 flex items-center justify-center text-[var(--sq-burgundy)]">
            <CalendarDays className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base sm:text-lg text-[var(--sq-burgundy)] leading-tight">
              Weekly Activity
            </h2>
            <p className="text-xs text-[var(--sq-text-muted)] font-medium">
              Consistency waters the roots
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="font-display font-bold text-lg sm:text-xl text-[var(--sq-burgundy)]">
            {weeklyPercent}%
          </span>
          <span className="block text-[11px] text-[var(--sq-text-muted)] font-medium">
            This week
          </span>
        </div>
      </div>

      {/* 7-Day Botanical Bar Grid */}
      <div className="grid grid-cols-7 gap-1 sm:gap-3">
        {days.map((entry) => {
          const ratio = entry.total > 0 ? Math.min(1, entry.completed / entry.total) : 0;
          const heightPct = entry.completed === 0 ? 14 : Math.max(18, Math.round(ratio * 100));
          const isFull = entry.completed >= entry.total && entry.total > 0;

          return (
            <div
              key={entry.day}
              className={`flex flex-col items-center gap-1.5 py-2 px-1 sm:p-2 rounded-xl sm:rounded-2xl border transition-colors min-w-0 ${
                entry.isToday
                  ? 'bg-[var(--sq-blush)]/30 border-[var(--sq-dusty-rose)]'
                  : 'bg-[var(--sq-ivory)]/75 border-transparent'
              }`}
            >
              <div className="w-full h-14 flex items-end justify-center">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-3.5 sm:w-4 rounded-full transition-all ${
                    entry.completed === 0
                      ? 'bg-[var(--sq-beige)]'
                      : isFull
                      ? 'bg-[var(--sq-burgundy)]'
                      : 'bg-[var(--sq-dusty-rose)]'
                  }`}
                  title={`${entry.day}: ${entry.completed}/${entry.total} quests`}
                />
              </div>

              <span
                className={`text-xs font-semibold ${
                  entry.isToday ? 'text-[var(--sq-burgundy)]' : 'text-[var(--sq-text-muted)]'
                }`}
              >
                {entry.day}
              </span>

              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  entry.isToday ? 'bg-[var(--sq-gold)]' : 'bg-transparent'
                }`}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
