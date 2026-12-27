import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Coins, LogOut } from 'lucide-react';
import StreakIndicator from './StreakIndicator';
import { useAuth } from '../context/useAuth';
import BrandMark from './BrandMark';

export default function DashboardHeader({ greeting, streakDays, coinBalance = 0 }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [formattedDate] = useState(() => new Intl.DateTimeFormat('en-US', {
    weekday: 'long', month: 'short', day: 'numeric',
  }).format(new Date()));

  return (
    <header className="mb-6 rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface)] px-5 py-6 shadow-[var(--sq-shadow-soft)] sm:px-8 sm:py-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="mb-4 flex items-center gap-2 md:hidden"><BrandMark size={34}/><span className="text-base font-semibold text-[var(--sq-text)]">SproutQuest</span></div>
          <p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-[var(--sq-accent)]"><Calendar size={15}/>{formattedDate}</p>
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-[var(--sq-text)] sm:text-4xl">{greeting.title}</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--sq-muted)]">{greeting.subtitle}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <StreakIndicator days={streakDays}/>
          <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] px-3 py-2 text-sm font-semibold text-[var(--sq-coins)]" title="Your coin balance"><Coins size={16}/>{coinBalance.toLocaleString()}</div>
          <div className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] text-sm font-bold text-[var(--sq-text)]" title={user.name}>{user.initials}</div>
          <button type="button" onClick={async () => { await logout(); navigate('/login', { replace: true }); }} title="Log out" aria-label="Log out" className="rounded-xl border border-[var(--sq-border)] p-2 text-[var(--sq-muted)] transition hover:bg-[var(--sq-surface-subtle)] lg:hidden"><LogOut size={16}/></button>
        </div>
      </div>
    </header>
  );
}
