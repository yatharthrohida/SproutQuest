import { Sparkles } from 'lucide-react';
import ProgressBar from './ProgressBar';
import { NEXT_PLANT_UNLOCK } from '../data/mockData';

function CherryBlossomPreview() {
  return (
    <svg
      viewBox="0 0 96 96"
      className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 select-none"
      role="img"
      aria-label="Cherry Blossom unlock illustration"
    >
      <circle cx="48" cy="48" r="44" fill="var(--sq-accent)" />
      {/* Terracotta Pot */}
      <path d="M32 68 L64 68 L59 82 L37 82 Z" fill="var(--sq-muted)" />
      <rect x="29" y="64" width="38" height="6" rx="3" fill="var(--sq-coins)" />
      {/* Trunk */}
      <path
        d="M48 64 C48 52 46 44 41 36 M47 50 C52 44 56 40 60 36"
        stroke="var(--sq-muted)"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      {/* Burgundy & Dusty Rose Blossoms */}
      <circle cx="40" cy="34" r="12" fill="var(--sq-accent)" />
      <circle cx="56" cy="36" r="10" fill="var(--sq-muted)" />
      <circle cx="48" cy="26" r="11" fill="var(--sq-accent)" />
      <circle cx="42" cy="28" r="3" fill="var(--sq-surface)" opacity="0.75" />
      <circle cx="55" cy="33" r="2.5" fill="var(--sq-surface-subtle)" opacity="0.85" />
      <circle cx="48" cy="24" r="2.4" fill="var(--sq-coins)" opacity="0.85" />
    </svg>
  );
}

export default function PlantUnlockCard({ streakDays = NEXT_PLANT_UNLOCK.currentStreak }) {
  const { name, badgeText, requirementText, targetStreak } = NEXT_PLANT_UNLOCK;
  const remaining = Math.max(0, targetStreak - streakDays);

  return (
    <section
      aria-label="Next Plant Unlock"
      className="relative overflow-hidden rounded-[24px] border border-[var(--sq-border)] bg-[var(--sq-surface)] p-4 shadow-[0_12px_32px_-22px_rgba(68,43,33,.4)] sm:p-5"
    >
      <div className="flex items-center gap-4">
        <CherryBlossomPreview />

        <div className="flex-1 min-w-0">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--sq-gold-soft)] border border-[var(--sq-gold)]/45 text-[var(--sq-burgundy)] font-bold text-[11px] mb-1.5">
            <Sparkles className="w-3 h-3 text-[var(--sq-gold)]" />
            <span>{badgeText}</span>
          </div>

          <h2 className="font-display font-bold text-lg text-[var(--sq-burgundy)] leading-tight">
            {name}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--sq-muted)] font-medium mt-0.5">
            {requirementText}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-[var(--sq-burgundy)]">
            {streakDays} / {targetStreak} days
          </span>
          <span className="text-[var(--sq-muted)]">
            {remaining === 0 ? 'Ready to unlock!' : `${remaining} days to go`}
          </span>
        </div>
        <ProgressBar
          value={streakDays}
          max={targetStreak}
          variant="rose"
          height="sm"
          label="Next plant unlock progress"
        />
      </div>
    </section>
  );
}
