import { Flame } from 'lucide-react';
import Card from './Card';

export default function PlantUnlockCard({ streakDays = 0 }) {
  const currentStreak = Math.max(0, Number(streakDays) || 0);
  const targetStreak = (Math.floor(currentStreak / 7) + 1) * 7;
  const remaining = targetStreak - currentStreak;
  const progress = Math.round((currentStreak / targetStreak) * 100);

  return (
    <Card padding="md" aria-label="Next streak milestone">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--sq-gold-soft)] text-[var(--sq-coins)]">
          <Flame size={21} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--sq-muted)]">Next streak milestone</p>
          <h2 className="mt-0.5 font-display text-lg font-bold text-[var(--sq-text)]">
            {targetStreak}-day streak
          </h2>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 text-sm">
        <span className="text-[var(--sq-muted)]">{currentStreak} of {targetStreak} days</span>
        <span className="font-semibold text-[var(--sq-text)]">{remaining} {remaining === 1 ? 'day' : 'days'} to go</span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--sq-surface-subtle)]"
        role="progressbar"
        aria-label="Progress to next streak milestone"
        aria-valuemin={0}
        aria-valuemax={targetStreak}
        aria-valuenow={Math.min(currentStreak, targetStreak)}
      >
        <div className="h-full rounded-full bg-[var(--sq-accent)] transition-[width] duration-300" style={{ width: progress + '%' }} />
      </div>
    </Card>
  );
}
