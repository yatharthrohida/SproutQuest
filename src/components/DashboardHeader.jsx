import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Coins, LogOut, Sparkles, Leaf } from 'lucide-react';
import StreakIndicator from './StreakIndicator';
import { useAuth } from '../context/useAuth';
import BrandMark from './BrandMark';

function WoodlandCanopy() {
  return (
    <svg viewBox="0 0 620 190" preserveAspectRatio="none" className="pointer-events-none absolute inset-y-0 right-0 h-full w-[65%] opacity-70" aria-hidden="true">
      <defs><linearGradient id="sq-canopy" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#78916C" stopOpacity=".22"/><stop offset="1" stopColor="#D8B66A" stopOpacity=".08"/></linearGradient></defs>
      <path d="M620 0C520 34 574 86 470 105S350 48 285 100S188 178 104 128" fill="none" stroke="#78916C" strokeWidth="5" strokeLinecap="round"/>
      <path d="M620 0C520 34 574 86 470 105S350 48 285 100S188 178 104 128" fill="none" stroke="#C5D0A6" strokeWidth="1.5" strokeLinecap="round"/>
      <g fill="url(#sq-canopy)" stroke="#78916C" strokeOpacity=".65" strokeWidth="1.5">
        <path d="M548 48q-52-55-69-14q22 42 69 14M486 95q-50-42-64-6q26 34 64 6M393 72q-20-58-51-34q7 42 51 34M301 121q-49-39-62-2q27 32 62 2M205 155q-39-47-58-17q18 39 58 17"/>
      </g>
      <g fill="#E0C47E"><circle cx="522" cy="126" r="3"/><circle cx="340" cy="42" r="2.5"/><circle cx="160" cy="96" r="3"/></g>
    </svg>
  );
}

export default function DashboardHeader({ greeting, streakDays, coinBalance = 0 }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [formattedDate] = useState(() => new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date()));
  return (
    <header className="relative mb-6 overflow-hidden rounded-[30px] border border-[#365B43]/25 bg-[linear-gradient(118deg,#183D30_0%,#254B38_55%,#3D6248_100%)] px-5 py-6 text-[#F4F2E6] shadow-[0_22px_50px_-28px_rgba(16,42,33,.65)] sm:px-8 sm:py-8">
      <div className="pointer-events-none absolute inset-0 opacity-20" style={{backgroundImage:'radial-gradient(circle at 12% 20%, #D8B66A 0 1px, transparent 2px), radial-gradient(circle at 75% 70%, #D8B66A 0 1px, transparent 2px)',backgroundSize:'38px 38px, 53px 53px'}}/>
      <WoodlandCanopy/>
      <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="mb-4 flex items-center gap-2 md:hidden"><BrandMark size={34}/><span className="font-display text-base font-semibold text-[#F4F2E6]">SproutQuest</span></div>
          <p className="mb-2 inline-flex items-center gap-2 text-[10px] font-extrabold tracking-[.22em] text-[#D8C58C]"><Sparkles size={13}/> YOUR WOODLAND, YOUR PACE</p>
          <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-[#F7F3E7] sm:text-4xl lg:text-[2.7rem]">{greeting.title}</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#D2DDC9]">{greeting.subtitle}</p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-[#E6E8D8]"><Calendar size={14} className="text-[#D8B66A]"/>{formattedDate}</div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <StreakIndicator days={streakDays}/>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B66A]/45 bg-[#D8B66A]/15 px-3 py-2 text-xs font-extrabold text-[#F5E5B8]" title="Your coin balance"><Coins size={14} className="text-[#E2C77D]"/>{coinBalance.toLocaleString()}</div>
          <div className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#D8B66A] bg-[#B8C49A] font-display text-sm font-bold text-[#183D30]" title={user.name}>{user.initials}</div>
          <button type="button" onClick={async () => { await logout(); navigate('/login', { replace: true }); }} title="Log out" aria-label="Log out" className="rounded-full border border-white/20 bg-white/10 p-2 text-[#E6E8D8] transition hover:bg-white/20 lg:hidden"><LogOut size={15}/></button>
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-[#718B63] via-[#D8B66A] to-transparent"/>
    </header>
  );
}
