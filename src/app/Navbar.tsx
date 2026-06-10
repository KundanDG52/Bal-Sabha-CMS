import { Search, Menu, Sun, Moon, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useUIStore } from '@/store/uiStore';
import { useSettingsStore } from '@/store/settingsStore';

export function Navbar() {
  const { toggleSidebar, globalSearch, setGlobalSearch } = useUIStore();
  const { settings, toggleDarkMode } = useSettingsStore();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-slate-200 bg-white/90 px-4 shadow-sm backdrop-blur-md dark:border-violet-900/30 dark:bg-[#0d0a1a]/90 sm:px-6">
      <Button variant="ghost" size="sm" className="lg:hidden" onClick={toggleSidebar}>
        <Menu className="h-5 w-5" />
      </Button>
      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-violet-400" />
        <input
          type="search"
          placeholder="Search yuvaks..."
          value={globalSearch}
          onChange={(e) => setGlobalSearch(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-primary-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-violet-900/30 dark:bg-violet-950/30 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-violet-500 dark:focus:bg-violet-950/50"
        />
      </div>
      <div className="ml-auto flex items-center gap-1.5">
        <Button variant="ghost" size="sm" onClick={toggleDarkMode} aria-label="Toggle theme" className="rounded-xl">
          {settings?.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-violet-900/30 dark:bg-violet-950/40">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-linear-to-br from-primary-500 to-primary-700">
            <User className="h-4 w-4 text-white" />
          </div>
          <span className="hidden text-sm font-semibold text-slate-700 dark:text-slate-200 sm:inline">Admin</span>
        </div>
      </div>
    </header>
  );
}
