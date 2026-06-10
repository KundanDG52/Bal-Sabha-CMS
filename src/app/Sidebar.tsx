import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, ClipboardCheck, GraduationCap,
  Trophy, Cake, FileText, Settings, X, UserCheck,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useUIStore } from '@/store/uiStore';
import { useSettingsStore } from '@/store/settingsStore';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/yuvaks', icon: Users, label: 'Yuvaks' },
  { to: '/karyakarta', icon: UserCheck, label: 'Karyakarta' },
  { to: '/attendance', icon: ClipboardCheck, label: 'Attendance' },
  { to: '/results', icon: GraduationCap, label: 'Results' },
  { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
  { to: '/birthdays', icon: Cake, label: 'Birthdays' },
  { to: '/reports', icon: FileText, label: 'Reports' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const settings = useSettingsStore((s) => s.settings);

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
      <aside className={cn(
        'fixed left-0 top-0 z-50 flex h-full w-64 flex-col transition-transform duration-300 lg:static lg:translate-x-0',
        'border-r border-slate-200 bg-white dark:border-violet-900/30 dark:bg-[#0d0a1a]',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-linear-to-r from-primary-600 to-primary-700 px-5 py-4 dark:border-violet-900/30 dark:from-violet-950 dark:to-[#0d0a1a]">
          <div className="flex items-center gap-3">
            {settings?.sabhaLogo ? (
              <img src={settings.sabhaLogo} alt="Logo" className="h-9 w-9 rounded-xl object-cover ring-2 ring-white/30" />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-sm font-bold text-white ring-2 ring-white/20 dark:bg-violet-500/20 dark:ring-violet-400/30">
                BS
              </div>
            )}
            <div>
              <p className="text-xs font-medium text-primary-100 dark:text-violet-400">CMS Admin</p>
              <p className="text-sm font-bold leading-tight text-white">{settings?.sabhaName ?? 'Bal Sabha'}</p>
            </div>
          </div>
          <button type="button" className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* nav */}
        <nav className="scrollbar-thin flex-1 overflow-y-auto p-2.5 space-y-0.5">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => window.innerWidth < 1024 && setSidebarOpen(false)}
              className={({ isActive }) => cn(
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-primary-50 text-primary-700 dark:bg-violet-500/15 dark:text-violet-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-violet-500/8 dark:hover:text-slate-200'
              )}
            >
              <span className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all duration-150',
                'bg-slate-100 group-hover:bg-primary-100 dark:bg-slate-800/60 dark:group-hover:bg-violet-500/15'
              )}>
                <Icon className="h-4 w-4" />
              </span>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-200 px-4 py-3 dark:border-violet-900/30">
          <p className="text-center text-xs text-slate-400 dark:text-slate-600">Bal Sabha CMS v1.0</p>
        </div>
      </aside>
    </>
  );
}
