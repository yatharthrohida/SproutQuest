import { Flame } from 'lucide-react';

export default function StreakIndicator({ days = 0, compact = false }) {
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full bg-[var(--sq-gold-soft)] border border-[var(--sq-gold)]/55 text-[var(--sq-burgundy)] shadow-xs ${
        compact ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'
      }`}
      title={`${days}-day habit streak`}
    >
      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[var(--sq-gold)]/25 text-[var(--sq-burgundy)]">
        <Flame className="w-3.5 h-3.5 fill-[var(--sq-gold)] text-[var(--sq-gold)]" />
      </span>
      <span className="font-semibold whitespace-nowrap">
        {days}d Streak
      </span>
    </div>
  );
}
