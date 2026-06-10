import { db } from '@/database/db';
import type { ResultRecord, ResultFormData } from '@/types';
import { generateId } from '@/utils/id';
import { getAcademicCategory, calculatePoints } from '@/utils/points';
import * as pointService from '@/services/pointService';

export async function getAllResults(): Promise<ResultRecord[]> {
  return db.results.orderBy('year').reverse().toArray();
}

export async function getResultsByYuvak(yuvakId: string): Promise<ResultRecord[]> {
  return db.results.where('yuvakId').equals(yuvakId).sortBy('year');
}

export async function createResult(data: ResultFormData): Promise<ResultRecord> {
  const now = new Date().toISOString();
  const record: ResultRecord = {
    id: generateId(),
    ...data,
    createdAt: now,
    updatedAt: now,
  };
  await db.results.add(record);
  const category = getAcademicCategory(data.overallPercentage);
  if (category) {
    const pts = calculatePoints(category, data.overallPercentage);
    await pointService.addPoint({
      yuvakId: data.yuvakId,
      category,
      points: pts,
      description: `Academic result ${data.overallPercentage}% (${data.year})`,
      date: now.split('T')[0],
    });
  }
  return record;
}

export async function updateResult(
  id: string,
  data: Partial<ResultFormData>
): Promise<ResultRecord | undefined> {
  const existing = await db.results.get(id);
  if (!existing) return undefined;
  const updated: ResultRecord = {
    ...existing,
    ...data,
    updatedAt: new Date().toISOString(),
  };
  await db.results.put(updated);
  return updated;
}

export async function deleteResult(id: string): Promise<void> {
  await db.results.delete(id);
}
