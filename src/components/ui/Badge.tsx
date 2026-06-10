import { cn } from '@/utils/cn';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';

const variants: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  success: 'bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-400',
  warning: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400',
  danger:  'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400',
  info:    'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
};

export function Badge({ children, variant = 'default', className }: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', variants[variant], className)}>
      {children}
    </span>
  );
}
