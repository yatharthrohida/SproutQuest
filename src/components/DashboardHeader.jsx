import { useState } from 'react';
import { Calendar, Sprout } from 'lucide-react';
import StreakIndicator from './StreakIndicator';
import { USER_PROFILE } from '../data/mockData';

export default function DashboardHeader({ greeting, streakDays }) {
  const [formattedDate] = useState(() =>
    new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }).format(new Date())
  );

  return (
    <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5">
      {/* Left: Brand mobile pill + Greeting */}
      <div className="min-w-0">
        <div className="flex items-center gap-2 md:hidden mb-2">
          <div className="w-7 h-7 rounded-xl bg-[#355E46] flex items-center justify-center">
            <Sprout className="w-4 h-4 text-[#F6F3E8]" />
          </div>
          <span className="font-display font-black text-base text-[#2B3A30]">
            SproutQuest
          </span>
        </div>

        <h1 className="font-display font-black text-2xl sm:text-3xl lg:text-[34px] text-[#2B3A30] tracking-tight leading-tight">
          {greeting.title}
        </h1>
        <p className="text-sm sm:text-base text-[#69786B] font-medium mt-1">
          {greeting.subtitle}
        </p>
      </div>

      {/* Right: Date, Streak, Avatar */}
      <div className="flex items-center flex-wrap gap-2.5 sm:gap-3 shrink-0">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFCF5] border border-[#E5DEC9] text-xs sm:text-sm font-semibold text-[#5E6D61] shadow-xs">
          <Calendar className="w-3.5 h-3.5 text-[#86A789]" />
          <span>{formattedDate}</span>
        </div>

        <StreakIndicator days={streakDays} />

        <div
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#E8B4B8] border-2 border-[#FFFCF5] shadow-xs flex items-center justify-center font-display font-extrabold text-xs sm:text-sm text-[#4A2E31]"
          title={`${USER_PROFILE.name} — ${USER_PROFILE.title}`}
        >
          {USER_PROFILE.initials}
        </div>
      </div>
    </header>
  );
}
