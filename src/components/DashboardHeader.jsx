import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, LogOut, Sprout } from 'lucide-react';
import StreakIndicator from './StreakIndicator';
import { useAuth } from '../context/useAuth';
import { USER_PROFILE } from '../data/mockData';

export default function DashboardHeader({ greeting, streakDays }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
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
          <div className="w-7 h-7 rounded-xl bg-[var(--sq-burgundy)] flex items-center justify-center">
            <Sprout className="w-4 h-4 text-[var(--sq-gold)]" />
          </div>
          <span className="font-display font-bold text-base text-[var(--sq-burgundy)]">
            SproutQuest
          </span>
        </div>

        <h1 className="font-display font-bold text-2xl sm:text-3xl lg:text-[34px] text-[var(--sq-burgundy)] tracking-tight leading-tight">
          {greeting.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--sq-text-muted)] font-medium mt-1">
          {greeting.subtitle}
        </p>
      </div>

      {/* Right: Date, Streak, Avatar */}
      <div className="flex items-center flex-wrap gap-2.5 sm:gap-3 shrink-0">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--sq-cream)] border border-[var(--sq-border)] text-xs sm:text-sm font-semibold text-[var(--sq-text)] shadow-xs">
          <Calendar className="w-3.5 h-3.5 text-[var(--sq-dusty-rose)]" />
          <span>{formattedDate}</span>
        </div>

        <StreakIndicator days={streakDays} />

        <div
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[var(--sq-blush)] border-2 border-[var(--sq-cream)] shadow-xs flex items-center justify-center font-display font-bold text-xs sm:text-sm text-[var(--sq-burgundy)]"
          title={`${user.name} — ${USER_PROFILE.title}`}
        >
          {user.initials}
        </div>

        <button
          type="button"
          onClick={async () => {
            await logout();
            navigate('/login', { replace: true });
          }}
          title="Log out"
          aria-label="Log out"
          className="lg:hidden p-2 rounded-full bg-[var(--sq-cream)] border border-[var(--sq-border)] text-[var(--sq-text-muted)] hover:text-[var(--sq-burgundy)] transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
