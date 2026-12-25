import { Flame } from 'lucide-react';

export default function StreakIndicator({ days = 0, compact = false }) {
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full bg-[#FDF3DC] border border-[#E9BD69]/70 text-[#7A5C41] shadow-xs ${
        compact ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'
      }`}
      title={`${days}-day habit streak`}
    >
      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#E9BD69]/30 text-[#B87A1E]">
        <Flame className="w-3.5 h-3.5 fill-[#E9BD69] text-[#B87A1E]" />
      </span>
      <span className="font-display font-extrabold whitespace-nowrap">
        {days}d Streak
      </span>
    </div>
  );
}
