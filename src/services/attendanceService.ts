import { db } from '@/database/db';
import type { AttendanceRecord, AttendanceStatus } from '@/types';
import { generateId } from '@/utils/id';
import { toISODate } from '@/utils/date';
import { calculateAttendancePercentage } from '@/utils/attendance';
import * as pointService from '@/services/pointService';

export async function getAttendanceByDate(date: string): Promise<AttendanceRecord[]> {
  return db.attendance.where('date').equals(date).toArray();
}

export async function getAttendanceByYuvak(yuvakId: string): Promise<AttendanceRecord[]> {
  return db.attendance.where('yuvakId').equals(yuvakId).toArray();
}

export async function getAllAttendance(): Promise<AttendanceRecord[]> {
  return db.attendance.toArray();
}

export async function markAttendance(
  yuvakId: string,
  date: string,
  status: AttendanceStatus
): Promise<AttendanceRecord> {
  const existing = await db.attendance
    .where('yuvakId')
    .equals(yuvakId)
    .filter((r) => r.date === date)
    .first();

  const now = new Date().toISOString();
  if (existing) {
    const updated: AttendanceRecord = { ...existing, status };
    await db.attendance.put(updated);
    if (status === 'Present') {
      await pointService.awardAttendancePoints(yuvakId, date);
    }
    return updated;
  }

  const record: AttendanceRecord = {
    id: generateId(),
    yuvakId,
    date,
    status,
    createdAt: now,
  };
  await db.attendance.add(record);
  if (status === 'Present') {
    await pointService.awardAttendancePoints(yuvakId, date);
  }
  return record;
}

export async function bulkMarkAttendance(
  entries: { yuvakId: string; status: AttendanceStatus }[],
  date: string = toISODate()
): Promise<void> {
  for (const entry of entries) {
    await markAttendance(entry.yuvakId, date, entry.status);
  }
}

export async function getYuvakAttendancePercentage(yuvakId: string): Promise<number> {
  const records = await getAttendanceByYuvak(yuvakId);
  const uniqueDates = [...new Set(records.map((r) => r.date))];
  return calculateAttendancePercentage(records, uniqueDates.length || records.length || 1);
}

export async function getMonthlyAttendance(
  year: number,
  month: number
): Promise<AttendanceRecord[]> {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const all = await getAllAttendance();
  return all.filter((r) => r.date.startsWith(prefix));
}

export async function getYearlyAttendance(year: number): Promise<AttendanceRecord[]> {
  const prefix = `${year}`;
  const all = await getAllAttendance();
  return all.filter((r) => r.date.startsWith(prefix));
}

export async function getTodayStats(): Promise<{ present: number; absent: number }> {
  const today = toISODate();
  const records = await getAttendanceByDate(today);
  return {
    present: records.filter((r) => r.status === 'Present').length,
    absent: records.filter((r) => r.status === 'Absent').length,
  };
}
