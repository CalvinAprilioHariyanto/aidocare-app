import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarBlank,
  ChatCircleDots,
  FileText,
  GearSix,
  HeartStraight,
  House,
  List,
  MagnifyingGlass,
  SignOut,
  X,
} from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../ui/Logo';
import { Avatar } from '../ui/Avatar';

const navItems = [
  { label: 'Home', to: '/patient', icon: House },
  { label: 'Ask Aido', to: '/patient/assistant', icon: ChatCircleDots },
  { label: 'Find a doctor', to: '/patient/find-doctor', icon: MagnifyingGlass },
  { label: 'Appointments', to: '/patient/appointments', icon: CalendarBlank },
  { label: 'Medical records', to: '/patient/records', icon: FileText },
  { label: 'Health profile', to: '/patient/health-profile', icon: HeartStraight },
];

const bottomItems = [{ label: 'Settings', to: '/patient/settings', icon: GearSix }];

function SidebarLink({ item, onClick }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.to === '/patient'}
      onClick={onClick}
      className={({ isActive }) =>
        `flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
          isActive ? 'bg-surface-mint text-primary-800' : 'text-text-secondary hover:bg-surface-muted hover:text-text-primary'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon size={20} weight={isActive ? 'fill' : 'regular'} aria-hidden="true" />
          {item.label}
        </>
      )}
    </NavLink>
  );
}

export function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Patient';
  const close = () => setMobileOpen(false);

  const sidebarContent = (
    <>
      <div className="flex h-16 items-center justify-between px-5">
        <Logo />
        <button
          type="button"
          onClick={close}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-text-muted hover:bg-surface-muted lg:hidden"
          aria-label="Close navigation"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <nav className="mt-4 flex flex-1 flex-col gap-1 px-3" aria-label="Main navigation">
        {navItems.map((item) => (
          <SidebarLink key={item.to} item={item} onClick={close} />
        ))}
      </nav>

      <div className="flex flex-col gap-1 px-3 pb-4">
        {bottomItems.map((item) => (
          <SidebarLink key={item.to} item={item} onClick={close} />
        ))}

        <div className="mt-3 flex items-center gap-3 border-t border-border px-2 pt-4">
          <Avatar name={fullName} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-text-primary">{fullName}</p>
            <p className="truncate text-xs text-text-muted">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-primary"
            aria-label="Log out"
            title="Log out"
          >
            <SignOut size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-surface px-4 lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-text-secondary hover:bg-surface-muted"
          aria-label="Open navigation"
          aria-expanded={mobileOpen}
        >
          <List size={24} aria-hidden="true" />
        </button>
      </div>

      {mobileOpen && <div className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden" onClick={close} aria-hidden="true" />}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-full w-[272px] flex-col border-r border-border bg-surface transition-transform duration-300 ease-out motion-reduce:transition-none lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-hidden={!mobileOpen}
      >
        {sidebarContent}
      </aside>

      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-[248px] lg:flex-col lg:border-r lg:border-border lg:bg-surface">
        {sidebarContent}
      </aside>
    </>
  );
}
