import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Coins, LogOut, Sparkles } from 'lucide-react';
import StreakIndicator from './StreakIndicator';
import { useAuth } from '../context/useAuth';
import BrandMark from './BrandMark';

function HeaderVine() {
  return <svg viewBox="0 0 520 110" preserveAspectRatio="none" className="pointer-events-none absolute right-0 top-0 h-full w-[58%] opacity-55" aria-hidden="true">
    <path d="M520 4C460 30 490 65 425 72S350 28 308 55S250 110 205 82" fill="none" stroke="#6D805B" strokeWidth="3.5" strokeLinecap="round"/>
    <path d="M458 31q-30-32-43-8q14 23 43 8M414 68q-28-24-37-3q15 19 37 3M344 54q-12-34-31-20q3 24 31 20M270 87q-30-23-38-2q17 18 38 2" fill="#82936B" stroke="#637A57" strokeWidth="1"/>
    <path d="M380 59q-6 25-27 30M318 62q-21 7-28 26" fill="none" stroke="#637A57" strokeWidth="2"/>
    <circle cx="433" cy="45" r="4" fill="#C78B91"/><circle cx="295" cy="77" r="3.5" fill="#C78B91"/>
  </svg>;
}

export default function DashboardHeader({ greeting, streakDays, coinBalance = 0 }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [formattedDate] = useState(() => new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date()));
  return (
    <header className="relative mb-6 overflow-hidden rounded-[28px] border border-[#D9C8B0] bg-[linear-gradient(115deg,#FBF4E8_0%,#F3E7D6_58%,#E8DDC8_100%)] px-5 py-5 shadow-[0_10px_32px_-22px_rgba(61,39,31,.4)] sm:px-7 sm:py-6">
      <HeaderVine/>
      <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2 md:hidden"><BrandMark size={32}/><span className="font-display text-base font-semibold text-[#56343C]">SproutQuest</span></div>
          <p className="mb-1 flex items-center gap-2 text-[10px] font-extrabold tracking-[.2em] text-[#75815D]"><Sparkles size={12}/> A LITTLE MORE ALIVE, EVERY DAY</p>
          <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-[#4A2D36] sm:text-4xl">{greeting.title}</h1>
          <p className="mt-1 max-w-xl text-sm text-[#786653]">{greeting.subtitle}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DCCCB5] bg-[#FFF9EF]/85 px-3 py-2 text-xs font-semibold text-[#654D40] shadow-sm"><Calendar size={14} className="text-[#78845F]"/>{formattedDate}</div>
          <StreakIndicator days={streakDays}/>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D1B579] bg-[#F8EBCB] px-3 py-2 text-xs font-extrabold text-[#64482E]" title="Your coin balance"><Coins size={14} className="text-[#B58A42]"/>{coinBalance.toLocaleString()}</div>
          <div className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#C39A55] bg-[#E8C7C9] font-display text-sm font-bold text-[#5B1F35]" title={user.name}>{user.initials}</div>
          <button type="button" onClick={async () => { await logout(); navigate('/login', { replace: true }); }} title="Log out" aria-label="Log out" className="rounded-full border border-[#D9C8B0] bg-[#FFF9EF] p-2 text-[#796653] transition hover:text-[#5B1F35] lg:hidden"><LogOut size={15}/></button>
        </div>
      </div>
    </header>
  );
}
