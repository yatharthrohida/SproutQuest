import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Flower2, CheckSquare, BookMarked, BarChart3, Trophy, Settings, Sprout, LogOut } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { NAV_ITEMS, USER_PROFILE } from '../data/mockData';

const ICON_MAP = { dashboard: LayoutDashboard, garden: Flower2, habits: CheckSquare, collection: BookMarked, analytics: BarChart3, achievements: Trophy, settings: Settings };

function NavigationItem({ item, mobile = false }) {
  const Icon = ICON_MAP[item.id] || Sprout;
  if (!item.available) return <div key={item.id} aria-disabled="true" title={`${item.label} — Coming soon`} className={mobile ? 'flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-semibold text-[var(--sq-text-muted)]/65' : 'flex items-center justify-center lg:justify-between gap-2 px-3 py-2.5 rounded-2xl text-[var(--sq-text-on-dark-muted)]/75 font-medium text-sm select-none cursor-not-allowed'}><div className={mobile ? 'flex flex-col items-center gap-0.5' : 'flex items-center gap-3 min-w-0'}><Icon className={mobile ? 'w-4 h-4' : 'w-5 h-5 shrink-0 opacity-75'} /><span className={mobile ? '' : 'hidden lg:inline truncate'}>{mobile ? 'Soon' : item.label}</span></div>{!mobile && <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[var(--sq-dark-wine)]/70 text-[var(--sq-blush)]">Soon</span>}</div>;
  return <NavLink key={item.id} to={item.path} end={item.path === '/'} title={item.label} className={({ isActive }) => mobile ? `flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-semibold transition-colors ${isActive ? 'text-[var(--sq-burgundy)] bg-[var(--sq-blush)]/45' : 'text-[var(--sq-text-muted)] hover:bg-[var(--sq-blush)]/30'}` : `flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-2xl font-semibold text-sm transition-colors ${isActive ? 'bg-[var(--sq-dusty-rose)]/25 border border-[var(--sq-dusty-rose)]/45 text-[var(--sq-ivory)] shadow-sm' : 'border border-transparent text-[var(--sq-text-on-dark-muted)] hover:bg-[var(--sq-wine)]/50'}`}><Icon className={mobile ? 'w-4 h-4' : 'w-5 h-5 shrink-0'} /><span className={mobile ? '' : 'hidden lg:inline truncate'}>{item.label}</span></NavLink>;
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => { await logout(); navigate('/login', { replace: true }); };
  return <>
    <aside aria-label="Primary Navigation" className="hidden md:flex md:w-20 lg:w-64 shrink-0 flex-col justify-between bg-[var(--sq-burgundy)] border-r border-[var(--sq-dark-wine)] min-h-screen sticky top-0 py-6 px-3 lg:px-5 transition-all">
      <div>
        <div className="flex items-center gap-3 px-2 lg:px-2 mb-8"><div className="w-10 h-10 rounded-2xl bg-[var(--sq-wine)] border border-[var(--sq-gold)]/40 flex items-center justify-center shadow-sm shrink-0"><Sprout className="w-5 h-5 text-[var(--sq-gold)]" /></div><div className="hidden lg:block min-w-0"><span className="font-display font-bold text-xl tracking-tight text-[var(--sq-ivory)] block leading-none">SproutQuest</span><span className="text-[11px] font-medium text-[var(--sq-text-on-dark-muted)] mt-1 block">Small habits. Big blooms.</span></div></div>
        <nav aria-label="Main menu" className="space-y-1.5">{NAV_ITEMS.map((item) => <NavigationItem key={item.id} item={item} />)}</nav>
      </div>
      <div className="pt-4 border-t border-[var(--sq-wine)]/70"><div className="flex items-center justify-center lg:justify-between gap-2 px-2.5 py-2.5 rounded-2xl bg-[var(--sq-dark-wine)]/55 border border-[var(--sq-wine)]" title={user.email ? `${user.name} (${user.email})` : user.name}><div className="flex items-center gap-3 min-w-0"><div className="w-9 h-9 rounded-full bg-[var(--sq-blush)] border-2 border-[var(--sq-gold)]/70 flex items-center justify-center font-display font-bold text-xs text-[var(--sq-burgundy)] shrink-0">{user.initials}</div><div className="hidden lg:block min-w-0"><p className="font-semibold text-sm text-[var(--sq-ivory)] truncate leading-tight">{user.name}</p><p className="text-xs text-[var(--sq-text-on-dark-muted)] truncate">{USER_PROFILE.title}</p></div></div><button type="button" onClick={handleLogout} title="Log out" aria-label="Log out" className="hidden lg:flex p-1.5 rounded-xl text-[var(--sq-text-on-dark-muted)] hover:text-[var(--sq-ivory)] hover:bg-[var(--sq-wine)] transition-colors cursor-pointer shrink-0"><LogOut className="w-4 h-4" /></button></div></div>
    </aside>
    <nav aria-label="Mobile Navigation" className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--sq-cream)]/95 backdrop-blur-xs border-t border-[var(--sq-border)] px-2 py-2 flex items-center justify-around shadow-lg">{NAV_ITEMS.slice(0, 4).map((item) => <NavigationItem key={item.id} item={item} mobile />)}</nav>
  </>;
}
