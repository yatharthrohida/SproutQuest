import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Flower2,
  CheckSquare,
  BookMarked,
  BarChart3,
  Trophy,
  Settings,
  Sprout,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { NAV_ITEMS, USER_PROFILE } from '../data/mockData';

const ICON_MAP = {
  dashboard: LayoutDashboard,
  garden: Flower2,
  habits: CheckSquare,
  collection: BookMarked,
  analytics: BarChart3,
  achievements: Trophy,
  settings: Settings,
};

export default function Sidebar() {
  const { user } = useAuth();

  return (
    <>
      {/* Desktop & Tablet Persistent Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className="hidden md:flex md:w-20 lg:w-64 shrink-0 flex-col justify-between bg-[#E3EBE0] border-r border-[#CFDCCA] min-h-screen sticky top-0 py-6 px-3 lg:px-5 transition-all"
      >
        <div>
          {/* Brand Logo */}
          <div className="flex items-center gap-3 px-2 lg:px-2 mb-8">
            <div className="w-10 h-10 rounded-2xl bg-[#355E46] flex items-center justify-center shadow-sm shrink-0">
              <Sprout className="w-5 h-5 text-[#F6F3E8]" />
            </div>
            <div className="hidden lg:block min-w-0">
              <span className="font-display font-black text-xl tracking-tight text-[#2B3A30] block leading-none">
                SproutQuest
              </span>
              <span className="text-[11px] font-medium text-[#5A6D5E] mt-1 block">
                Small habits. Big blooms.
              </span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = ICON_MAP[item.id] || Sprout;
              const isActive = item.id === 'dashboard';

              if (isActive) {
                return (
                  <div
                    key={item.id}
                    aria-current="page"
                    className="flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-2xl bg-[#355E46] text-[#FFFCF5] font-display font-bold text-sm shadow-sm cursor-default"
                    title={item.label}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="hidden lg:inline truncate">{item.label}</span>
                  </div>
                );
              }

              return (
                <div
                  key={item.id}
                  aria-disabled="true"
                  title={`${item.label} — Coming soon`}
                  className="flex items-center justify-center lg:justify-between gap-2 px-3 py-2.5 rounded-2xl text-[#5E7062]/80 font-display font-semibold text-sm select-none cursor-not-allowed hover:bg-[#D7E2D4]/50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-5 h-5 shrink-0 opacity-75" />
                    <span className="hidden lg:inline truncate">{item.label}</span>
                  </div>
                  <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#D4E0D0] text-[#4C6352]">
                    Soon
                  </span>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Profile Section at Bottom */}
        <div className="pt-4 border-t border-[#CFDCCA]">
          <Link
            to="/login"
            title={user.isAuthenticated ? 'Switch account' : 'Log in or register'}
            className="flex items-center justify-center lg:justify-between gap-2 px-2 py-2 rounded-2xl bg-[#FFFCF5]/75 hover:bg-[#FFFCF5] border border-[#D4E0D0] transition-colors group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#E8B4B8] border-2 border-[#FFFCF5] flex items-center justify-center font-display font-extrabold text-xs text-[#4A2E31] shrink-0">
                {user.initials}
              </div>
              <div className="hidden lg:block min-w-0">
                <p className="font-display font-bold text-sm text-[#2B3A30] truncate leading-tight">
                  {user.name}
                </p>
                <p className="text-xs text-[#69786B] truncate">
                  {user.isAuthenticated ? USER_PROFILE.title : 'Sign in / Register'}
                </p>
              </div>
            </div>
            <LogIn className="hidden lg:block w-4 h-4 text-[#69786B] group-hover:text-[#355E46] shrink-0" />
          </Link>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FFFCF5]/95 backdrop-blur-xs border-t border-[#E5DEC9] px-3 py-2 flex items-center justify-around shadow-lg"
      >
        {NAV_ITEMS.slice(0, 4).map((item) => {
          const Icon = ICON_MAP[item.id] || Sprout;
          const isActive = item.id === 'dashboard';
          return (
            <div
              key={item.id}
              aria-current={isActive ? 'page' : undefined}
              aria-disabled={!isActive}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-display font-bold ${
                isActive
                  ? 'text-[#355E46] bg-[#E3EBE0]'
                  : 'text-[#69786B]/65'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{isActive ? item.label : 'Soon'}</span>
            </div>
          );
        })}
      </nav>
    </>
  );
}
