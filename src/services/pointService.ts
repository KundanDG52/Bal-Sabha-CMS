import { db } from '@/database/db';
import type { PointRecord, PointCategory, PointFormData } from '@/types';
import { generateId } from '@/utils/id';
import { calculatePoints } from '@/utils/points';

export async function getAllPoints(): Promise<PointRecord[]> {
  return db.points.toArray();
}

export async function getPointsByYuvak(yuvakId: string): Promise<PointRecord[]> {
  return db.points.where('yuvakId').equals(yuvakId).toArray();
}

export async function getTotalPointsByYuvak(yuvakId: string): Promise<number> {
  const points = await getPointsByYuvak(yuvakId);
  return points.reduce((sum, p) => sum + p.points, 0);
}

export async function addPoint(data: {
  yuvakId: string;
  category: PointCategory;
  points: number;
  description: string;
  date: string;
}): Promise<PointRecord> {
  const d = new Date(data.date);
  const record: PointRecord = {
    id: generateId(),
    yuvakId: data.yuvakId,
    category: data.category,
    points: data.points,
    description: data.description,
    date: data.date,
    month: d.getMonth(),
    year: d.getFullYear(),
    createdAt: new Date().toISOString(),
  };
  await db.points.add(record);
  return record;
}

export async function createPointFromForm(
  data: PointFormData,
  customPoints?: number
): Promise<PointRecord> {
  const pts =
    data.category === 'manual' && customPoints !== undefined
      ? customPoints
      : calculatePoints(data.category);
  return addPoint({
    yuvakId: data.yuvakId,
    category: data.category,
    points: pts,
    description: data.description,
    date: data.date,
  });
}

export async function awardAttendancePoints(
  yuvakId: string,
  date: string
): Promise<PointRecord | null> {
  const existing = await db.points
    .where('yuvakId')
    .equals(yuvakId)
    .filter((p) => p.category === 'attendance' && p.date === date)
    .first();
  if (existing) return null;
  return addPoint({
    yuvakId,
    category: 'attendance',
    points: calculatePoints('attendance'),
    description: `Attendance on ${date}`,
    date,
  });
}

export async function deletePoint(id: string): Promise<void> {
  await db.points.delete(id);
}

export async function getLeaderboard(limit = 10): Promise<
  { yuvakId: string; points: number }[]
> {
  const all = await getAllPoints();
  const map = new Map<string, number>();
  for (const p of all) {
    map.set(p.yuvakId, (map.get(p.yuvakId) ?? 0) + p.points);
  }
  return [...map.entries()]
    .map(([yuvakId, points]) => ({ yuvakId, points }))
    .sort((a, b) => b.points - a.points)
    .slice(0, limit);
}

export async function getMonthlyRanking(
  month: number,
  year: number
): Promise<{ yuvakId: string; points: number }[]> {
  const records = await db.points
    .where('month')
    .equals(month)
    .filter((p) => p.year === year)
    .toArray();
  const map = new Map<string, number>();
  for (const p of records) {
    map.set(p.yuvakId, (map.get(p.yuvakId) ?? 0) + p.points);
  }
  return [...map.entries()]
    .map(([yuvakId, points]) => ({ yuvakId, points }))
    .sort((a, b) => b.points - a.points);
}

export async function getYearlyRanking(year: number): Promise<
  { yuvakId: string; points: number }[]
> {
  const records = await db.points.where('year').equals(year).toArray();
  const map = new Map<string, number>();
  for (const p of records) {
    map.set(p.yuvakId, (map.get(p.yuvakId) ?? 0) + p.points);
  }
  return [...map.entries()]
    .map(([yuvakId, points]) => ({ yuvakId, points }))
    .sort((a, b) => b.points - a.points);
}

export async function getTotalPointsAwarded(): Promise<number> {
  const all = await getAllPoints();
  return all.reduce((sum, p) => sum + p.points, 0);
}

export async function getMostImproved(): Promise<{
  yuvakId: string;
  improvement: number;
} | null> {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;

  const current = await getMonthlyRanking(currentMonth, currentYear);
  const previous = await getMonthlyRanking(prevMonth, prevYear);

  const prevMap = new Map(previous.map((p) => [p.yuvakId, p.points]));
  let best: { yuvakId: string; improvement: number } | null = null;

  for (const entry of current) {
    const prevPts = prevMap.get(entry.yuvakId) ?? 0;
    const improvement = entry.points - prevPts;
    if (!best || improvement > best.improvement) {
      best = { yuvakId: entry.yuvakId, improvement };
    }
  }
  return best && best.improvement > 0 ? best : null;
}
