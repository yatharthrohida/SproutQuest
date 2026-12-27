import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Flower2, CheckSquare, BookMarked, BarChart3,
  Trophy, Settings, LogOut, ShoppingBag, MoreHorizontal,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import BrandMark from './BrandMark';
import Button from './Button';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', path: '/' },
  { id: 'garden', label: 'My Garden', path: '/garden' },
  { id: 'habits', label: 'My Habits', path: '/habits' },
  { id: 'collection', label: 'Plant Collection', path: '/collection' },
  { id: 'shop', label: 'Flower Shop', path: '/shop' },
  { id: 'analytics', label: 'Analytics', path: '/analytics' },
  { id: 'achievements', label: 'Achievements', path: '/achievements' },
  { id: 'settings', label: 'Settings', path: '/settings' },
];

const ICON_MAP = {
  dashboard: LayoutDashboard,
  garden: Flower2,
  habits: CheckSquare,
  collection: BookMarked,
  shop: ShoppingBag,
  analytics: BarChart3,
  achievements: Trophy,
  settings: Settings,
};

function NavigationItem({ item, mobile = false, onNavigate }) {
  const Icon = ICON_MAP[item.id];
  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      title={item.label}
      onClick={onNavigate}
      className={({ isActive }) => [
        'relative flex rounded-xl font-semibold transition-colors duration-150',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
        'focus-visible:outline-[var(--sq-accent)]',
        mobile
          ? 'min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-1.5 text-xs'
          : 'min-h-11 items-center gap-3 px-3 py-2.5 text-sm',
        isActive
          ? 'bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]'
          : 'text-[var(--sq-muted)] hover:bg-[var(--sq-surface-subtle)] hover:text-[var(--sq-text)]',
      ].join(' ')}
    >
      <Icon className={mobile ? 'h-5 w-5 shrink-0' : 'h-[18px] w-[18px] shrink-0'} aria-hidden="true" />
      <span className={mobile ? 'max-w-full truncate' : 'truncate'}>{item.label}</span>
    </NavLink>
  );
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [moreOpen, setMoreOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const initials = (user.name || user.email || 'SQ')
    .split(/[\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <>
      <aside
        aria-label="Primary navigation"
        className="sticky top-0 hidden min-h-screen w-20 shrink-0 flex-col justify-between border-r border-[var(--sq-border)] bg-[var(--sq-surface)] px-3 py-5 md:flex lg:w-64 lg:px-4"
      >
        <div>
          <div className="mb-8 flex items-center justify-center gap-3 px-1 lg:justify-start">
            <BrandMark size={40} className="shrink-0" />
            <div className="hidden min-w-0 lg:block">
              <span className="block font-display text-lg font-bold leading-tight text-[var(--sq-text)]">SproutQuest</span>
              <span className="mt-0.5 block text-xs text-[var(--sq-muted)]">A world, grown daily.</span>
            </div>
          </div>
          <nav aria-label="Main menu" className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavigationItem key={item.id} item={item} />
            ))}
          </nav>
        </div>

        <div className="border-t border-[var(--sq-border)] pt-4">
          <div
            className="flex items-center justify-center gap-2 rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] p-2 lg:justify-between lg:px-3"
            title={user.email ? user.name + ' (' + user.email + ')' : user.name}
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--sq-accent)] text-xs font-bold text-[var(--sq-accent-contrast)]">
                {initials}
              </div>
              <div className="hidden min-w-0 lg:block">
                <p className="truncate text-sm font-semibold leading-tight text-[var(--sq-text)]">{user.name}</p>
                <p className="truncate text-xs text-[var(--sq-muted)]">{user.email}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              aria-label="Log out"
              title="Log out"
              className="hidden min-h-9 min-w-9 px-2 lg:inline-flex"
            >
              <LogOut size={16} />
            </Button>
          </div>
        </div>
      </aside>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 flex items-stretch gap-1 border-t border-[var(--sq-border)] bg-[var(--sq-surface)] px-2 pt-1.5 shadow-[0_-4px_18px_rgba(23,33,28,0.07)] md:hidden"
        style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
      >
        {NAV_ITEMS.slice(0, 4).map((item) => (
          <NavigationItem key={item.id} item={item} mobile />
        ))}
        <div className="relative flex min-w-0 flex-1">
          <button
            type="button"
            aria-label="More pages"
            aria-haspopup="true"
            aria-expanded={moreOpen}
            aria-controls="mobile-more-pages"
            onClick={() => setMoreOpen((open) => !open)}
            className="flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-sm font-semibold text-[var(--sq-muted)] hover:bg-[var(--sq-surface-subtle)] hover:text-[var(--sq-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sq-accent)]"
          >
            <MoreHorizontal className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="max-w-full truncate">More</span>
          </button>
          {moreOpen && (
            <div
              id="mobile-more-pages"
              className="absolute bottom-full right-0 mb-2 w-52 rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface)] p-2 shadow-[var(--sq-shadow-raised)]"
              onKeyDown={(event) => {
                if (event.key === 'Escape') setMoreOpen(false);
              }}
            >
              <nav aria-label="More pages" className="space-y-1">
                {NAV_ITEMS.slice(4).map((item) => (
                  <NavigationItem
                    key={item.id}
                    item={item}
                    onNavigate={() => setMoreOpen(false)}
                  />
                ))}
              </nav>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}
