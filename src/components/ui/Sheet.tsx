import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button } from './Button';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  side?: 'left' | 'right';
}

export function Sheet({ open, onClose, title, children, side = 'right' }: SheetProps) {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className={cn(
        'fixed top-0 flex h-full w-full max-w-md flex-col shadow-2xl',
        'border-slate-200 bg-white dark:border-violet-900/30 dark:bg-[#100d1f]',
        side === 'right' ? 'right-0 border-l' : 'left-0 border-r'
      )}>
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-violet-900/30">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="scrollbar-thin overflow-y-auto p-6" style={{ flex: '1 1 auto' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
