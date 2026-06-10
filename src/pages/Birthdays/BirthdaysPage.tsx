import { Cake } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { useAsyncData } from '@/hooks/useLiveQuery';
import { getAllYuvaks } from '@/services/yuvakService';
import {
  isBirthdayToday,
  isBirthdayThisMonth,
  isUpcomingBirthday,
  sortByUpcomingBirthday,
  formatBirthday,
  daysUntilBirthday,
} from '@/utils/birthday';

export function BirthdaysPage() {
  const { data: yuvaks } = useAsyncData(() => getAllYuvaks(), []);

  const today = yuvaks?.filter((y) => isBirthdayToday(y.dob)) ?? [];
  const upcoming = sortByUpcomingBirthday(
    yuvaks?.filter((y) => isUpcomingBirthday(y.dob, 30) && !isBirthdayToday(y.dob)) ?? []
  );
  const thisMonth = yuvaks?.filter((y) => isBirthdayThisMonth(y.dob)) ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Birthday Tracker</h1>
        <p className="mt-0.5 text-sm text-slate-500">Celebrate yuvak birthdays</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <BirthdaySection title="Today's Birthdays" yuvaks={today} highlight />
        <BirthdaySection title="Upcoming (30 days)" yuvaks={upcoming} showDays />
        <BirthdaySection title="This Month" yuvaks={thisMonth} />
      </div>
    </div>
  );
}

function BirthdaySection({
  title,
  yuvaks,
  highlight,
  showDays,
}: {
  title: string;
  yuvaks: { id: string; fullName: string; photo?: string; dob: string }[];
  highlight?: boolean;
  showDays?: boolean;
}) {
  return (
    <Card title={title}>
      {yuvaks.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-slate-400">
          <Cake className="h-8 w-8" />
          <p className="text-sm">None</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {yuvaks.map((y) => (
            <li
              key={y.id}
              className={`flex items-center gap-3 rounded-xl p-3 transition-colors ${
                highlight
                  ? 'bg-gradient-to-r from-pink-50 to-rose-50 dark:from-pink-950/20 dark:to-rose-950/10'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <Avatar src={y.photo} name={y.fullName} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">{y.fullName}</p>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <Cake className="h-3 w-3" />
                  {formatBirthday(y.dob)}
                </p>
              </div>
              {showDays && (
                <Badge variant="warning">{daysUntilBirthday(y.dob)}d</Badge>
              )}
              {highlight && (
                <span className="inline-flex items-center gap-1 rounded-full bg-pink-100 px-2.5 py-0.5 text-xs font-semibold text-pink-600 dark:bg-pink-900/40 dark:text-pink-300">
                  🎂 Today!
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
