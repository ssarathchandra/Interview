import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  BookOpen,
  Mic,
  History,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/e-learning', label: 'Learning Path', icon: BookOpen },
  { to: '/interview', label: 'Mock Interview', icon: Mic },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const AppShell: React.FC<AppShellProps> = ({
  children,
  title,
  subtitle,
  actions,
}) => {
  const { user, dbUser, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const candidateName =
    dbUser?.displayName || user?.displayName || user?.email?.split('@')[0] || 'Account';

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between p-4 bg-white border-r border-zinc-200">
      <div className="space-y-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => {
            navigate('/dashboard');
            setMobileOpen(false);
          }}
          className="flex items-center gap-2.5 px-2 py-1 text-left"
        >
          <img
            src="/logo.jpg"
            alt="SkillForge"
            className="w-7 h-7 rounded-lg object-cover border border-zinc-200"
          />
          <span className="text-base font-semibold tracking-tight text-zinc-900">
            SkillForge
          </span>
        </button>

        {/* Nav */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive
                      ? 'bg-zinc-100 text-zinc-900 font-medium'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Footer */}
      <div className="pt-4 border-t border-zinc-200 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={candidateName}
              className="w-7 h-7 rounded-full border border-zinc-200 shrink-0"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-700 flex items-center justify-center text-xs font-semibold shrink-0">
              {candidateName.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs font-medium text-zinc-900 truncate">{candidateName}</p>
            <p className="text-[11px] text-zinc-500 truncate">{user?.email || ''}</p>
          </div>
        </div>
        <button
          onClick={logout}
          title="Sign out"
          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors shrink-0"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-zinc-900/30"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] h-full z-10">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100"
            >
              <X className="w-4 h-4" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (Mobile menu + optional Page Title) */}
        <header className="sticky top-0 z-30 bg-zinc-50/90 backdrop-blur-sm border-b border-zinc-200 px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-zinc-200 bg-white text-zinc-700"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              {title && (
                <h1 className="text-sm sm:text-base font-semibold text-zinc-900 truncate">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="text-xs text-zinc-500 truncate hidden sm:block">{subtitle}</p>
              )}
            </div>
          </div>

          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppShell;
