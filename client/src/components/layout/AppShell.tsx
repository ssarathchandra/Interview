import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Mic,
  BookOpen,
  History,
  Settings,
  LogOut,
  Menu,
  X,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../ui/Logo';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/interview', label: 'Mock Interview', icon: Mic },
  { to: '/e-learning', label: 'Learning Hub', icon: BookOpen },
  { to: '/history', label: 'Session History', icon: History },
];

const SECONDARY_NAV: NavItem[] = [{ to: '/settings', label: 'Settings', icon: Settings }];

const LOOP_STEPS = ['Interview', 'Find gaps', 'Learn', 'Re-test'];

interface AppShellProps {
  title: string;
  description?: React.ReactNode;
  eyebrow?: string;
  actions?: React.ReactNode;
  width?: 'narrow' | 'default' | 'wide';
  children: React.ReactNode;
}

const WIDTHS: Record<NonNullable<AppShellProps['width']>, string> = {
  narrow: 'max-w-3xl',
  default: 'max-w-6xl',
  wide: 'max-w-7xl',
};

const NavLinkItem: React.FC<{ item: NavItem; onNavigate?: () => void }> = ({ item, onNavigate }) => (
  <NavLink
    to={item.to}
    onClick={onNavigate}
    className={({ isActive }) =>
      `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
        isActive
          ? 'bg-white/10 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]'
          : 'text-ink-200 hover:bg-white/5 hover:text-white'
      }`
    }
  >
    {({ isActive }) => (
      <>
        {isActive && (
          <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-indigo-400" />
        )}
        <item.icon
          className={`h-[18px] w-[18px] shrink-0 transition-colors ${
            isActive ? 'text-indigo-300' : 'text-ink-300 group-hover:text-white'
          }`}
        />
        <span>{item.label}</span>
      </>
    )}
  </NavLink>
);

const SidebarContent: React.FC<{ onNavigate?: () => void }> = ({ onNavigate }) => {
  const { user, dbUser, logout } = useAuth();
  const name =
    dbUser?.displayName || user?.displayName || user?.email?.split('@')[0] || 'Candidate';
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-4 pt-6">
        <Logo variant="dark" />
      </div>

      <nav className="flex-1 space-y-7 overflow-y-auto px-3 pt-4" aria-label="Primary">
        <div className="space-y-1">
          <p className="px-3 pb-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink-400">
            Workspace
          </p>
          {PRIMARY_NAV.map((item) => (
            <NavLinkItem key={item.to} item={item} onNavigate={onNavigate} />
          ))}
        </div>
        <div className="space-y-1">
          <p className="px-3 pb-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink-400">
            Account
          </p>
          {SECONDARY_NAV.map((item) => (
            <NavLinkItem key={item.to} item={item} onNavigate={onNavigate} />
          ))}
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <p className="text-xs font-semibold text-white">The adaptive loop</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-ink-300">
            Every interview feeds your learning plan — and every lesson sharpens the next interview.
          </p>
          <ol className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1.5">
            {LOOP_STEPS.map((step, i) => (
              <li key={step} className="flex items-center gap-1.5">
                <span className="whitespace-nowrap rounded-md bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-200">
                  {step}
                </span>
                {i < LOOP_STEPS.length - 1 && <ArrowRight className="h-3 w-3 shrink-0 text-ink-500" />}
              </li>
            ))}
          </ol>
        </div>
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-xl p-2">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={name}
              className="h-9 w-9 shrink-0 rounded-full border border-white/20 object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-indigo-700 text-xs font-bold text-white">
              {initials || 'P'}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{name}</p>
            <p className="truncate text-[11.5px] text-ink-300">{user?.email || 'Signed in'}</p>
          </div>
          <button
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-lg p-2 text-ink-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const AppShell: React.FC<AppShellProps> = ({
  title,
  description,
  eyebrow,
  actions,
  width = 'default',
  children,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#f5f6fa] font-sans text-slate-900">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] bg-ink-900 lg:block">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(420px_260px_at_0%_0%,rgba(122,104,251,0.22),transparent_70%)]" />
        <div className="relative h-full">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur lg:hidden">
        <Logo markClassName="w-8 h-8 shrink-0" />
        <button
          onClick={() => setDrawerOpen(true)}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[280px] bg-ink-900 shadow-2xl">
            <button
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-4 z-10 rounded-lg p-2 text-ink-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div className="lg:pl-[264px]">
        <main className={`mx-auto w-full ${WIDTHS[width]} px-4 pb-12 pt-8 sm:px-8 lg:pt-10`}>
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
              <h1 className="text-2xl font-extrabold text-slate-900 sm:text-[1.75rem] sm:leading-tight">
                {title}
              </h1>
              {description && (
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">{description}</p>
              )}
            </div>
            {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
          </div>

          {children}
        </main>

        <footer className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-1 px-4 pb-8 text-xs text-slate-400 sm:flex-row sm:px-8">
          <span>© 2026 PrepMind AI</span>
          <span>Adaptive interview &amp; e-learning platform</span>
        </footer>
      </div>
    </div>
  );
};

export default AppShell;
