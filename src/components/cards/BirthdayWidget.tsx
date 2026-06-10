import { Cake } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar } from '@/components/ui/Avatar';
import { formatBirthday, daysUntilBirthday } from '@/utils/birthday';
import type { Yuvak } from '@/types';

interface BirthdayWidgetProps {
  yuvaks: Yuvak[];
  title?: string;
}

export function BirthdayWidget({ yuvaks, title = 'Upcoming Birthdays' }: BirthdayWidgetProps) {
  if (yuvaks.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <Cake className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
        <p className="text-sm text-slate-500">No upcoming birthdays</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-pink-50 to-rose-50 px-5 py-4 dark:border-slate-800 dark:from-pink-950/20 dark:to-rose-950/20">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-pink-100 dark:bg-pink-900/40">
            <Cake className="h-4 w-4 text-pink-500" />
          </div>
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</h3>
        </div>
        <Link
          to="/birthdays"
          className="text-xs font-medium text-primary-600 hover:text-primary-700 hover:underline dark:text-primary-400"
        >
          View all
        </Link>
      </div>
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {yuvaks.slice(0, 6).map((y) => {
          const days = daysUntilBirthday(y.dob);
          const isToday = days === 0;
          return (
            <li
              key={y.id}
              className={`flex items-center gap-3 px-5 py-3 transition-colors ${isToday ? 'bg-pink-50/60 dark:bg-pink-950/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
            >
              <Avatar src={y.photo} name={y.fullName} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">{y.fullName}</p>
                <p className="text-xs text-slate-400">{formatBirthday(y.dob)}</p>
              </div>
              {isToday ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-pink-100 px-2 py-0.5 text-xs font-semibold text-pink-600 dark:bg-pink-900/40 dark:text-pink-300">
                  🎂 Today!
                </span>
              ) : (
                <span className="text-xs font-medium text-slate-400">
                  {days}d
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
