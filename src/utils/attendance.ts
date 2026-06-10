import type { AttendanceRecord } from '@/types';

export function calculateAttendancePercentage(
  records: AttendanceRecord[],
  totalSabhas: number
): number {
  if (totalSabhas === 0) return 0;
  const present = records.filter((r) => r.status === 'Present').length;
  return Math.round((present / totalSabhas) * 100 * 100) / 100;
}

export function getUniqueSabhaDates(records: AttendanceRecord[]): string[] {
  return [...new Set(records.map((r) => r.date))].sort();
}
