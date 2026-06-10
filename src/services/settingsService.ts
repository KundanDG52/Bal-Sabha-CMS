import { db, ensureDefaultSettings } from '@/database/db';
import type { AppSettings, BackupData } from '@/types';

export async function getSettings(): Promise<AppSettings> {
  return ensureDefaultSettings();
}

export async function updateSettings(
  updates: Partial<Pick<AppSettings, 'sabhaName' | 'sabhaLogo' | 'darkMode'>>
): Promise<AppSettings> {
  const current = await getSettings();
  const updated: AppSettings = {
    ...current,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  await db.settings.put(updated);
  return updated;
}

export async function exportBackup(): Promise<BackupData> {
  const [yuvaks, attendance, results, points, settings] = await Promise.all([
    db.yuvaks.toArray(),
    db.attendance.toArray(),
    db.results.toArray(),
    db.points.toArray(),
    db.settings.toArray(),
  ]);
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    yuvaks,
    attendance,
    results,
    points,
    settings,
  };
}

export async function importBackup(data: BackupData): Promise<void> {
  await db.transaction('rw', [db.yuvaks, db.attendance, db.results, db.points, db.settings], async () => {
    await db.yuvaks.clear();
    await db.attendance.clear();
    await db.results.clear();
    await db.points.clear();
    await db.settings.clear();
    await db.yuvaks.bulkAdd(data.yuvaks);
    await db.attendance.bulkAdd(data.attendance);
    await db.results.bulkAdd(data.results);
    await db.points.bulkAdd(data.points);
    if (data.settings.length > 0) {
      await db.settings.bulkAdd(data.settings);
    } else {
      await ensureDefaultSettings();
    }
  });
}

export async function resetAllData(): Promise<void> {
  await db.transaction('rw', [db.yuvaks, db.attendance, db.results, db.points, db.settings], async () => {
    await db.yuvaks.clear();
    await db.attendance.clear();
    await db.results.clear();
    await db.points.clear();
    await db.settings.clear();
  });
  await ensureDefaultSettings();
}
