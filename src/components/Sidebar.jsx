import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Flower2, CheckSquare, BookMarked, BarChart3, Trophy, Settings, LogOut, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { NAV_ITEMS } from '../data/mockData';
import BrandMark from './BrandMark';

const ICON_MAP = { dashboard: LayoutDashboard, garden: Flower2, habits: CheckSquare, collection: BookMarked, shop: ShoppingBag, analytics: BarChart3, achievements: Trophy, settings: Settings };

function NavigationItem({ item, mobile = false }) {
  const Icon = ICON_MAP[item.id];
  return <NavLink to={item.path} end={item.path === '/'} title={item.label} className={({ isActive }) => mobile ? `flex flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-semibold transition-colors ${isActive ? 'bg-[var(--sq-blush)]/50 text-[var(--sq-burgundy)]' : 'text-[var(--sq-text-muted)] hover:bg-[var(--sq-blush)]/25'}` : `flex items-center gap-3 rounded-xl border px-3 py-3 text-sm font-semibold transition-all ${isActive ? 'border-[var(--sq-dusty-rose)]/35 bg-[var(--sq-wine)] text-[var(--sq-ivory)] shadow-sm' : 'border-transparent text-[var(--sq-text-on-dark-muted)] hover:border-[var(--sq-wine)]/50 hover:bg-[var(--sq-wine)]/40 hover:text-[var(--sq-ivory)]'}`}><Icon className={mobile ? 'h-4 w-4' : 'h-[18px] w-[18px] shrink-0'} /><span className={mobile ? '' : 'truncate'}>{item.label}</span></NavLink>;
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => { await logout(); navigate('/login', { replace: true }); };
  const initials = (user.name || user.email || 'SQ').split(/[\s@]+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('');
  return <>
    <aside aria-label="Primary Navigation" className="sticky top-0 hidden min-h-screen w-20 shrink-0 flex-col justify-between border-r border-[var(--sq-dark-wine)] bg-[var(--sq-burgundy)] px-3 py-6 md:flex lg:w-64 lg:px-5">
      <div>
        <div className="mb-10 flex items-center gap-3 px-1"><BrandMark size={42} className="shrink-0" /><div className="hidden min-w-0 lg:block"><span className="block font-display text-xl font-semibold leading-none tracking-tight text-[var(--sq-ivory)]">SproutQuest</span><span className="mt-1 block text-[10px] font-medium tracking-wide text-[var(--sq-text-on-dark-muted)]">A world, grown daily.</span></div></div>
        <nav aria-label="Main menu" className="space-y-1.5">{NAV_ITEMS.map((item) => <NavigationItem key={item.id} item={item} />)}</nav>
      </div>
      <div className="border-t border-[var(--sq-wine)]/70 pt-4"><div className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--sq-wine)] bg-[var(--sq-dark-wine)]/55 px-2 py-2.5 lg:justify-between lg:px-3" title={user.email ? `${user.name} (${user.email})` : user.name}><div className="flex min-w-0 items-center gap-3"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-[var(--sq-gold)]/70 bg-[var(--sq-blush)] font-display text-xs font-bold text-[var(--sq-burgundy)]">{initials}</div><div className="hidden min-w-0 lg:block"><p className="truncate text-sm font-semibold leading-tight text-[var(--sq-ivory)]">{user.name}</p><p className="truncate text-xs text-[var(--sq-text-on-dark-muted)]">{user.email}</p></div></div><button type="button" onClick={handleLogout} title="Log out" aria-label="Log out" className="hidden shrink-0 rounded-lg p-1.5 text-[var(--sq-text-on-dark-muted)] transition hover:bg-[var(--sq-wine)] hover:text-white lg:flex"><LogOut size={16} /></button></div></div>
    </aside>
    <nav aria-label="Mobile Navigation" className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[var(--sq-border)] bg-[var(--sq-cream)]/95 px-2 py-2 backdrop-blur-md shadow-lg md:hidden">{NAV_ITEMS.slice(0, 5).map((item) => <NavigationItem key={item.id} item={item} mobile />)}</nav>
  </>;
}
