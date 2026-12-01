import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarBlank,
  ChartBar,
  ClipboardText,
  GearSix,
  House,
  List,
  SignOut,
  UsersThree,
  X,
} from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../ui/Logo';
import { Avatar } from '../ui/Avatar';

const navigationGroups = [
  [{ name: 'Today', to: '/doctor/dashboard', icon: House }],
  [
    { name: 'Schedule', to: '/doctor/schedule', icon: CalendarBlank },
    { name: 'Patients', to: '/doctor/patients', icon: UsersThree },
    { name: 'Medical records', to: '/doctor/records', icon: ClipboardText },
  ],
  [
    { name: 'Analytics', to: '/doctor/analytics', icon: ChartBar },
    { name: 'Notifications', to: '/doctor/notifications', icon: Bell },
  ],
];

const settingsItem = { name: 'Settings', to: '/doctor/settings', icon: GearSix };

function NavItem({ item, onNavigate }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
          isActive ? 'bg-surface-mint text-primary-800' : 'text-text-secondary hover:bg-surface-muted hover:text-text-primary'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon size={20} weight={isActive ? 'fill' : 'regular'} aria-hidden="true" />
          {item.name}
        </>
      )}
    </NavLink>
  );
}

export function DoctorPortalLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ');
  const doctorName = fullName ? `dr. ${fullName}` : user?.email || 'Doctor';
  const close = () => setSidebarOpen(false);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-background">
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden" onClick={close} aria-hidden="true" />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-border bg-surface transition-transform duration-300 ease-out motion-reduce:transition-none lg:w-[248px] lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <Logo />
          </div>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-text-muted hover:bg-surface-muted lg:hidden"
            onClick={close}
            aria-label="Close navigation"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <p className="-mt-2 px-5 text-xs font-medium text-text-muted">Doctor portal</p>

        <nav className="mt-6 flex flex-1 flex-col gap-5 overflow-y-auto px-3" aria-label="Doctor navigation">
          {navigationGroups.map((group, index) => (
            <ul key={index} className="flex flex-col gap-1">
              {group.map((item) => (
                <li key={item.to}>
                  <NavItem item={item} onNavigate={close} />
                </li>
              ))}
            </ul>
          ))}
        </nav>

        <div className="flex flex-col gap-1 px-3 pb-4">
          <NavItem item={settingsItem} onNavigate={close} />
          <div className="mt-3 flex items-center gap-3 border-t border-border px-2 pt-4">
            <Avatar name={fullName || doctorName} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-text-primary">{doctorName}</p>
              <p className="truncate text-xs text-text-muted">{user?.specialty || user?.email}</p>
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
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface px-4 lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-text-secondary hover:bg-surface-muted"
          aria-label="Open navigation"
          aria-expanded={sidebarOpen}
        >
          <List size={24} aria-hidden="true" />
        </button>
      </header>

      <main className="lg:pl-[248px]">
        <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
