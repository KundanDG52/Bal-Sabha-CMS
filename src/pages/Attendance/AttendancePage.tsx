import { useEffect, useState, useMemo } from 'react';
import { Check, X, ScanLine } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { AttendanceCalendar } from '@/components/attendance/AttendanceCalendar';
import { QRScanner } from '@/components/attendance/QRScanner';
import { useYuvakStore } from '@/store/yuvakStore';
import * as attendanceService from '@/services/attendanceService';
import { toISODate } from '@/utils/date';
import { useAsyncData } from '@/hooks/useLiveQuery';
import type { AttendanceStatus } from '@/types';
import { cn } from '@/utils/cn';

export function AttendancePage() {
  const { yuvaks, loadYuvaks } = useYuvakStore();
  const [selectedDate, setSelectedDate] = useState(toISODate());
  const [view, setView] = useState<'daily' | 'monthly' | 'yearly'>('daily');
  const [qrOpen, setQrOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth());
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());

  const { data: todayRecords, refresh } = useAsyncData(
    () => attendanceService.getAttendanceByDate(selectedDate),
    [selectedDate]
  );

  const { data: allAttendance } = useAsyncData(
    () => attendanceService.getAllAttendance(),
    []
  );

  useEffect(() => {
    loadYuvaks();
  }, [loadYuvaks]);

  const statusMap = useMemo(() => {
    const map = new Map<string, AttendanceStatus>();
    todayRecords?.forEach((r) => map.set(r.yuvakId, r.status));
    return map;
  }, [todayRecords]);

  const markOne = async (yuvakId: string, status: AttendanceStatus) => {
    await attendanceService.markAttendance(yuvakId, selectedDate, status);
    refresh();
    toast.success(`Marked ${status}`);
  };

  const markAll = async (status: AttendanceStatus) => {
    await attendanceService.bulkMarkAttendance(
      yuvaks.map((y) => ({ yuvakId: y.id, status })),
      selectedDate
    );
    refresh();
    toast.success(`All marked ${status}`);
  };

  const monthlyRecords = useMemo(() => {
    if (!allAttendance) return [];
    const prefix = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}`;
    return allAttendance.filter((r) => r.date.startsWith(prefix));
  }, [allAttendance, calendarMonth, calendarYear]);

  const yearlyStats = useMemo(() => {
    if (!allAttendance) return [];
    const yearRecords = allAttendance.filter((r) => r.date.startsWith(String(calendarYear)));
    return yuvaks.map((y) => {
      const records = yearRecords.filter((r) => r.yuvakId === y.id);
      const uniqueDates = [...new Set(records.map((r) => r.date))].length;
      const present = records.filter((r) => r.status === 'Present').length;
      const pct = uniqueDates > 0 ? Math.round((present / uniqueDates) * 100) : 0;
      return { yuvak: y, present, total: uniqueDates, pct };
    });
  }, [allAttendance, yuvaks, calendarYear]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Attendance Tracker</h1>
          <p className="mt-0.5 text-sm text-slate-500">Mark and view attendance records</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
          />
          <Button variant="outline" onClick={() => markAll('Present')}>
            <Check className="h-4 w-4" /> All Present
          </Button>
          <Button variant="outline" onClick={() => markAll('Absent')}>
            <X className="h-4 w-4" /> All Absent
          </Button>
          <Button onClick={() => setQrOpen(true)}>
            <ScanLine className="h-4 w-4" /> QR Scan
          </Button>
        </div>
      </div>

      <div className="flex gap-1 rounded-xl border border-slate-200 bg-slate-100/60 p-1 dark:border-slate-700 dark:bg-slate-800/60">
        {(['daily', 'monthly', 'yearly'] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setView(v)}
            className={cn(
              'flex-1 rounded-lg px-4 py-1.5 text-sm font-medium transition-all duration-150',
              view === v
                ? 'bg-white text-primary-700 shadow-sm dark:bg-slate-700 dark:text-primary-300'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            )}
          >
            {v.charAt(0).toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>

      {view === 'daily' && (
        <Card title={`Attendance — ${selectedDate}`}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {yuvaks.map((y) => {
              const status = statusMap.get(y.id);
              return (
                <div
                  key={y.id}
                  className={cn(
                    'flex items-center justify-between rounded-xl border p-3 transition-colors',
                    status === 'Present'
                      ? 'border-green-200 bg-green-50 dark:border-green-800/50 dark:bg-green-900/10'
                      : status === 'Absent'
                        ? 'border-red-200 bg-red-50 dark:border-red-800/50 dark:bg-red-900/10'
                        : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={y.photo} name={y.fullName} size="sm" />
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{y.fullName}</span>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => markOne(y.id, 'Present')}
                      className={cn(
                        'rounded-lg p-1.5 transition-colors',
                        status === 'Present'
                          ? 'bg-green-500 text-white shadow-sm'
                          : 'text-slate-400 hover:bg-green-100 hover:text-green-600 dark:hover:bg-green-900/30'
                      )}
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => markOne(y.id, 'Absent')}
                      className={cn(
                        'rounded-lg p-1.5 transition-colors',
                        status === 'Absent'
                          ? 'bg-red-500 text-white shadow-sm'
                          : 'text-slate-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/30'
                      )}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {yuvaks.length === 0 && (
            <p className="py-8 text-center text-slate-500">No yuvaks. Add yuvaks first.</p>
          )}
        </Card>
      )}

      {view === 'monthly' && (
        <Card
          title="Monthly Calendar"
          action={
            <div className="flex gap-2">
              <select
                value={calendarMonth}
                onChange={(e) => setCalendarMonth(Number(e.target.value))}
                className="rounded border px-2 py-1 text-sm dark:bg-slate-800"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i} value={i}>
                    {new Date(2000, i).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </select>
              <select
                value={calendarYear}
                onChange={(e) => setCalendarYear(Number(e.target.value))}
                className="rounded border px-2 py-1 text-sm dark:bg-slate-800"
              >
                {[2024, 2025, 2026, 2027].map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          }
        >
          <AttendanceCalendar
            year={calendarYear}
            month={calendarMonth}
            records={monthlyRecords}
            onDateClick={setSelectedDate}
          />
        </Card>
      )}

      {view === 'yearly' && (
        <Card title={`Yearly Attendance ${calendarYear}`}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b dark:border-slate-700">
                  <th className="px-4 py-2 text-left">Yuvak</th>
                  <th className="px-4 py-2 text-left">Present</th>
                  <th className="px-4 py-2 text-left">Sabhas</th>
                  <th className="px-4 py-2 text-left">%</th>
                </tr>
              </thead>
              <tbody>
                {yearlyStats.map(({ yuvak, present, total, pct }) => (
                  <tr key={yuvak.id} className="border-b dark:border-slate-700">
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <Avatar src={yuvak.photo} name={yuvak.fullName} size="sm" />
                        {yuvak.fullName}
                      </div>
                    </td>
                    <td className="px-4 py-2">{present}</td>
                    <td className="px-4 py-2">{total}</td>
                    <td className="px-4 py-2">
                      <Badge variant={pct >= 75 ? 'success' : pct >= 50 ? 'warning' : 'danger'}>
                        {pct}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Dialog open={qrOpen} onClose={() => setQrOpen(false)} title="QR Attendance Scanner" size="md">
        <QRScanner onSuccess={() => { refresh(); setQrOpen(false); }} onClose={() => setQrOpen(false)} />
      </Dialog>
    </div>
  );
}
