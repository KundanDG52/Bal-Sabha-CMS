import { db } from '@/database/db';
import type { Yuvak, YuvakFormData } from '@/types';
import { generateId } from '@/utils/id';
import { calculateAge } from '@/utils/age';
import QRCode from 'qrcode';

export async function getAllYuvaks(): Promise<Yuvak[]> {
  return db.yuvaks.orderBy('fullName').toArray();
}

export async function getYuvakById(id: string): Promise<Yuvak | undefined> {
  return db.yuvaks.get(id);
}

export async function createYuvak(data: YuvakFormData): Promise<Yuvak> {
  const id = generateId();
  const now = new Date().toISOString();
  const qrCode = await QRCode.toDataURL(id, { width: 200, margin: 1 });
  const yuvak: Yuvak = {
    id,
    ...data,
    age: calculateAge(data.dob),
    qrCode,
    createdAt: now,
    updatedAt: now,
  };
  await db.yuvaks.add(yuvak);
  return yuvak;
}

export async function updateYuvak(
  id: string,
  data: Partial<YuvakFormData>
): Promise<Yuvak | undefined> {
  const existing = await db.yuvaks.get(id);
  if (!existing) return undefined;
  const updated: Yuvak = {
    ...existing,
    ...data,
    age: data.dob ? calculateAge(data.dob) : existing.age,
    updatedAt: new Date().toISOString(),
  };
  await db.yuvaks.put(updated);
  return updated;
}

export async function deleteYuvak(id: string): Promise<void> {
  await db.transaction('rw', [db.yuvaks, db.attendance, db.results, db.points], async () => {
    await db.yuvaks.delete(id);
    await db.attendance.where('yuvakId').equals(id).delete();
    await db.results.where('yuvakId').equals(id).delete();
    await db.points.where('yuvakId').equals(id).delete();
  });
}

export async function searchYuvaks(query: string): Promise<Yuvak[]> {
  const all = await getAllYuvaks();
  const q = query.toLowerCase().trim();
  if (!q) return all;
  return all.filter(
    (y) =>
      y.fullName.toLowerCase().includes(q) ||
      y.school.toLowerCase().includes(q) ||
      y.standard.toLowerCase().includes(q) ||
      y.fatherName.toLowerCase().includes(q)
  );
}
