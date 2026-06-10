import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}

const config = {
  default: { icon: 'from-primary-500 to-primary-700', light: 'border-primary-100 bg-primary-50/50', dark: 'dark:border-primary-900/40 dark:bg-primary-950/20' },
  success: { icon: 'from-green-500 to-emerald-600', light: 'border-green-100 bg-green-50/50', dark: 'dark:border-green-900/40 dark:bg-green-950/20' },
  warning: { icon: 'from-amber-400 to-orange-500', light: 'border-amber-100 bg-amber-50/50', dark: 'dark:border-amber-900/40 dark:bg-amber-950/20' },
  danger:  { icon: 'from-red-500 to-rose-600', light: 'border-red-100 bg-red-50/50', dark: 'dark:border-red-900/40 dark:bg-red-950/20' },
  info:    { icon: 'from-cyan-500 to-blue-500', light: 'border-blue-100 bg-blue-50/50', dark: 'dark:border-cyan-900/40 dark:bg-cyan-950/20' },
};

export function StatCard({ title, value, icon: Icon, trend, variant = 'default' }: StatCardProps) {
  const c = config[variant];
  return (
    <div className={cn(
      'group relative overflow-hidden rounded-2xl border p-5 transition-all duration-200',
      'hover:shadow-md hover:-translate-y-0.5',
      c.light, c.dark,
      'dark:backdrop-blur-sm'
    )}>
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-2 truncate text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
          {trend && <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">{trend}</p>}
        </div>
        <div className={cn('shrink-0 rounded-xl p-3 transition-transform duration-200 group-hover:scale-110 bg-linear-to-br text-white shadow-sm', c.icon)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
