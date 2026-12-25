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
      <circle cx="48" cy="48" r="44" fill="#F9E6E8" />
      {/* Pot / Soil */}
      <path d="M32 68 L64 68 L59 82 L37 82 Z" fill="#AD8968" />
      <rect x="29" y="64" width="38" height="6" rx="3" fill="#C49E7C" />
      {/* Trunk */}
      <path
        d="M48 64 C48 52 46 44 41 36 M47 50 C52 44 56 40 60 36"
        stroke="#7A5C41"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      {/* Blossoms */}
      <circle cx="40" cy="34" r="12" fill="#E8B4B8" />
      <circle cx="56" cy="36" r="10" fill="#F2C8CC" />
      <circle cx="48" cy="26" r="11" fill="#F4D0D3" />
      <circle cx="42" cy="28" r="3" fill="#FFFCF5" opacity="0.75" />
      <circle cx="55" cy="33" r="2.5" fill="#FFFCF5" opacity="0.75" />
      <circle cx="48" cy="24" r="2.2" fill="#E9BD69" opacity="0.7" />
    </svg>
  );
}

export default function PlantUnlockCard({ streakDays = NEXT_PLANT_UNLOCK.currentStreak }) {
  const { name, badgeText, requirementText, targetStreak } = NEXT_PLANT_UNLOCK;
  const remaining = Math.max(0, targetStreak - streakDays);

  return (
    <section
      aria-label="Next Plant Unlock"
      className="bg-[#FFFCF5] rounded-[24px] border border-[#E5DEC9] p-4 sm:p-5 shadow-[var(--sq-shadow-card)]"
    >
      <div className="flex items-center gap-4">
        <CherryBlossomPreview />

        <div className="flex-1 min-w-0">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F9E6E8] text-[#8E4A52] font-display font-extrabold text-[11px] mb-1.5">
            <Sparkles className="w-3 h-3" />
            <span>{badgeText}</span>
          </div>

          <h2 className="font-display font-extrabold text-lg text-[#2B3A30] leading-tight">
            {name}
          </h2>
          <p className="text-xs sm:text-sm text-[#69786B] font-medium mt-0.5">
            {requirementText}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-1.5">
        <div className="flex items-center justify-between text-xs font-display font-bold">
          <span className="text-[#355E46]">
            {streakDays} / {targetStreak} days
          </span>
          <span className="text-[#69786B]">
            {remaining === 0 ? 'Ready to unlock!' : `${remaining} days to go`}
          </span>
        </div>
        <ProgressBar
          value={streakDays}
          max={targetStreak}
          variant="blossom"
          height="sm"
          label="Next plant unlock progress"
        />
      </div>
    </section>
  );
}
