import { db } from '@/database/db';
import { getAllYuvaks } from '@/services/yuvakService';
import { getTodayStats } from '@/services/attendanceService';
import * as pointService from '@/services/pointService';
import { isUpcomingBirthday } from '@/utils/birthday';
import type { DashboardStats } from '@/types';
import { format, subMonths, parseISO, startOfMonth } from 'date-fns';

export async function getDashboardStats(): Promise<DashboardStats> {
  const [yuvaks, todayStats, totalPoints, leaderboard] = await Promise.all([
    getAllYuvaks(),
    getTodayStats(),
    pointService.getTotalPointsAwarded(),
    pointService.getLeaderboard(1),
  ]);

  const upcomingBirthdays = yuvaks.filter((y) => isUpcomingBirthday(y.dob, 30)).length;

  let topPerformer: DashboardStats['topPerformer'] = null;
  if (leaderboard.length > 0) {
    const top = leaderboard[0];
    const yuvak = yuvaks.find((y) => y.id === top.yuvakId);
    if (yuvak) {
      topPerformer = { name: yuvak.fullName, points: top.points };
    }
  }

  return {
    totalYuvaks: yuvaks.length,
    presentToday: todayStats.present,
    absentToday: todayStats.absent,
    upcomingBirthdays,
    topPerformer,
    totalPointsAwarded: totalPoints,
  };
}

export async function getAttendanceTrend(months = 6): Promise<
  { month: string; present: number; absent: number }[]
> {
  const all = await db.attendance.toArray();
  const result: { month: string; present: number; absent: number }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const d = subMonths(new Date(), i);
    const key = format(d, 'yyyy-MM');
    const label = format(d, 'MMM yyyy');
    const monthRecords = all.filter((r) => r.date.startsWith(key));
    result.push({
      month: label,
      present: monthRecords.filter((r) => r.status === 'Present').length,
      absent: monthRecords.filter((r) => r.status === 'Absent').length,
    });
  }
  return result;
}

export async function getResultGrowthTrend(): Promise<
  { year: string; avgPercentage: number }[]
> {
  const results = await db.results.toArray();
  const yearMap = new Map<number, number[]>();
  for (const r of results) {
    const arr = yearMap.get(r.year) ?? [];
    arr.push(r.overallPercentage);
    yearMap.set(r.year, arr);
  }
  return [...yearMap.entries()]
    .sort(([a], [b]) => a - b)
    .map(([year, percentages]) => ({
      year: String(year),
      avgPercentage: Math.round(
        percentages.reduce((s, p) => s + p, 0) / percentages.length
      ),
    }));
}

export async function getMonthlyNewYuvaks(months = 6): Promise<
  { month: string; count: number }[]
> {
  const yuvaks = await getAllYuvaks();
  const result: { month: string; count: number }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const d = startOfMonth(subMonths(new Date(), i));
    const key = format(d, 'yyyy-MM');
    const label = format(d, 'MMM yyyy');
    const count = yuvaks.filter((y) => {
      try {
        return format(parseISO(y.joinDate), 'yyyy-MM') === key;
      } catch {
        return false;
      }
    }).length;
    result.push({ month: label, count });
  }
  return result;
}

export async function getTop10PointHolders(): Promise<
  { name: string; points: number; photo?: string }[]
> {
  const [leaderboard, yuvaks] = await Promise.all([
    pointService.getLeaderboard(10),
    getAllYuvaks(),
  ]);
  return leaderboard.map((entry) => {
    const y = yuvaks.find((yv) => yv.id === entry.yuvakId);
    return {
      name: y?.fullName ?? 'Unknown',
      points: entry.points,
      photo: y?.photo,
    };
  });
}
