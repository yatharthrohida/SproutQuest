import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Coins, LogOut } from 'lucide-react';
import StreakIndicator from './StreakIndicator';
import { useAuth } from '../context/useAuth';
import BrandMark from './BrandMark';

export default function DashboardHeader({ greeting, streakDays, coinBalance = 0 }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [formattedDate] = useState(() => new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date()));
  return (
    <header className="flex flex-col gap-4 border-b border-[var(--sq-border)] pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="mb-3 flex items-center gap-2 md:hidden"><BrandMark size={30} /><span className="font-display text-base font-semibold text-[var(--sq-burgundy)]">SproutQuest</span></div>
        <p className="mb-1 text-[10px] font-bold tracking-[.18em] text-[var(--sq-sage)]">YOUR GARDEN IS WAITING</p>
        <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-[var(--sq-burgundy)] sm:text-4xl">{greeting.title}</h1>
        <p className="mt-1 text-sm text-[var(--sq-text-muted)]">{greeting.subtitle}</p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--sq-border)] bg-[var(--sq-cream)] px-3 py-2 text-xs font-semibold text-[var(--sq-text)]"><Calendar size={14} className="text-[var(--sq-sage)]" />{formattedDate}</div>
        <StreakIndicator days={streakDays} />
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sq-gold)]/50 bg-[var(--sq-gold-soft)] px-3 py-2 text-xs font-bold text-[var(--sq-burgundy)]" title="Your coin balance"><Coins size={14} className="text-[var(--sq-gold)]" />{coinBalance.toLocaleString()}</div>
        <div className="grid h-10 w-10 place-items-center rounded-full border-2 border-[var(--sq-gold)] bg-[var(--sq-blush)] font-display text-sm font-bold text-[var(--sq-burgundy)]" title={user.name}>{user.initials}</div>
        <button type="button" onClick={async () => { await logout(); navigate('/login', { replace: true }); }} title="Log out" aria-label="Log out" className="rounded-full border border-[var(--sq-border)] bg-[var(--sq-cream)] p-2 text-[var(--sq-text-muted)] transition hover:text-[var(--sq-burgundy)] lg:hidden"><LogOut size={15} /></button>
      </div>
    </header>
  );
}
