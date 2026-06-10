import { format, getDay } from 'date-fns';
import { cn } from '@/utils/cn';
import type { AttendanceRecord } from '@/types';
import { getMonthDays } from '@/utils/date';

interface AttendanceCalendarProps {
  year: number;
  month: number;
  records: AttendanceRecord[];
  onDateClick?: (date: string) => void;
}

export function AttendanceCalendar({
  year,
  month,
  records,
  onDateClick,
}: AttendanceCalendarProps) {
  const days = getMonthDays(year, month);
  const recordMap = new Map(records.map((r) => [r.date, r]));
  const firstDayOffset = getDay(days[0]);

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div>
      <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-500">
        {weekDays.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDayOffset }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {days.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const record = recordMap.get(dateStr);
          const presentCount = records.filter(
            (r) => r.date === dateStr && r.status === 'Present'
          ).length;
          const absentCount = records.filter(
            (r) => r.date === dateStr && r.status === 'Absent'
          ).length;

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onDateClick?.(dateStr)}
              className={cn(
                'flex min-h-[3.5rem] flex-col items-center justify-center rounded-lg border p-1 text-xs transition-colors hover:border-primary-300',
                record
                  ? 'border-slate-200 bg-slate-50 dark:border-slate-600 dark:bg-slate-800'
                  : 'border-transparent'
              )}
            >
              <span className="font-medium">{format(day, 'd')}</span>
              {(presentCount > 0 || absentCount > 0) && (
                <div className="mt-1 flex gap-0.5">
                  {presentCount > 0 && (
                    <span className="rounded bg-green-100 px-1 text-[10px] text-green-700 dark:bg-green-900/40 dark:text-green-400">
                      {presentCount}P
                    </span>
                  )}
                  {absentCount > 0 && (
                    <span className="rounded bg-red-100 px-1 text-[10px] text-red-700 dark:bg-red-900/40 dark:text-red-400">
                      {absentCount}A
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function getRecordsForDate(
  records: AttendanceRecord[],
  date: string
): AttendanceRecord[] {
  return records.filter((r) => r.date === date);
}
