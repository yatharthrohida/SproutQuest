import { CalendarDays } from 'lucide-react';
import { WEEKLY_ACTIVITY } from '../data/mockData';

export default function WeeklyActivity() {
  const totalCompleted = WEEKLY_ACTIVITY.reduce((sum, d) => sum + d.completed, 0);
  const totalPossible = WEEKLY_ACTIVITY.reduce((sum, d) => sum + d.total, 0);
  const weeklyPercent =
    totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

  return (
    <section
      aria-label="Weekly Activity"
      className="bg-[#FFFCF5] rounded-[24px] border border-[#E5DEC9] p-4 sm:p-5 shadow-[var(--sq-shadow-card)]"
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#E3EBE0] flex items-center justify-center text-[#355E46]">
            <CalendarDays className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-base sm:text-lg text-[#2B3A30] leading-tight">
              Weekly Activity
            </h2>
            <p className="text-xs text-[#69786B] font-medium">
              Consistency waters the roots
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="font-display font-black text-lg sm:text-xl text-[#355E46]">
            {weeklyPercent}%
          </span>
          <span className="block text-[11px] text-[#69786B] font-medium">
            This week
          </span>
        </div>
      </div>

      {/* 7-Day Botanical Bar Grid */}
      <div className="grid grid-cols-7 gap-1 sm:gap-3">
        {WEEKLY_ACTIVITY.map((entry) => {
          const ratio = entry.total > 0 ? entry.completed / entry.total : 0;
          const heightPct = Math.max(14, Math.round(ratio * 100));
          const isFull = entry.completed === entry.total && entry.total > 0;

          return (
            <div
              key={entry.day}
              className={`flex flex-col items-center gap-1.5 py-2 px-1 sm:p-2 rounded-xl sm:rounded-2xl border transition-colors min-w-0 ${
                entry.isToday
                  ? 'bg-[#EEF5EC] border-[#86A789]'
                  : 'bg-[#F6F3E8]/60 border-transparent'
              }`}
            >
              <div className="w-full h-14 flex items-end justify-center">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-3.5 sm:w-4 rounded-full transition-all ${
                    entry.completed === 0
                      ? 'bg-[#E5DEC9]'
                      : isFull
                      ? 'bg-[#355E46]'
                      : 'bg-[#86A789]'
                  }`}
                  title={`${entry.day}: ${entry.completed}/${entry.total} quests`}
                />
              </div>

              <span
                className={`text-xs font-display font-bold ${
                  entry.isToday ? 'text-[#355E46]' : 'text-[#69786B]'
                }`}
              >
                {entry.day}
              </span>

              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  entry.isToday ? 'bg-[#E9BD69]' : 'bg-transparent'
                }`}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
