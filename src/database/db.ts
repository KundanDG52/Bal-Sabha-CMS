import Dexie, { type Table } from 'dexie';
import type {
  Yuvak,
  AttendanceRecord,
  ResultRecord,
  PointRecord,
  AppSettings,
} from '@/types';

export class BalSabhaDatabase extends Dexie {
  yuvaks!: Table<Yuvak, string>;
  attendance!: Table<AttendanceRecord, string>;
  results!: Table<ResultRecord, string>;
  points!: Table<PointRecord, string>;
  settings!: Table<AppSettings, string>;

  constructor() {
    super('BalSabhaCMS');
    this.version(1).stores({
      yuvaks: 'id, fullName, dob, joinDate, createdAt',
    });
    this.version(2).stores({
      yuvaks: 'id, fullName, dob, joinDate, karyakarta, createdAt',
      attendance: 'id, yuvakId, date, status, createdAt',
      results: 'id, yuvakId, year, createdAt',
      points: 'id, yuvakId, category, date, month, year, createdAt',
      settings: 'id',
    });
  }
}

export const db = new BalSabhaDatabase();

export const DEFAULT_SETTINGS_ID = 'app-settings';

export async function ensureDefaultSettings(): Promise<AppSettings> {
  const existing = await db.settings.get(DEFAULT_SETTINGS_ID);
  if (existing) return existing;
  const settings: AppSettings = {
    id: DEFAULT_SETTINGS_ID,
    sabhaName: 'Santa Cruz Bal Sabha',
    darkMode: false,
    updatedAt: new Date().toISOString(),
  };
  await db.settings.put(settings);
  return settings;
}
