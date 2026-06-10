export type AttendanceStatus = 'Present' | 'Absent';

export type PointCategory =
  | 'attendance'
  | 'newYuvak'
  | 'whiteShirt'
  | 'discipline'
  | 'academic85'
  | 'academic90'
  | 'academic95'
  | 'manual';

export interface Yuvak {
  id: string;
  photo?: string;
  fullName: string;
  dob: string;
  age: number;
  school: string;
  standard: string;
  address: string;
  fatherName: string;
  fatherContact: string;
  motherName: string;
  motherContact: string;
  guardianName: string;
  guardianContact: string;
  karyakarta?: string;
  joinDate: string;
  qrCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceRecord {
  id: string;
  yuvakId: string;
  date: string;
  status: AttendanceStatus;
  createdAt: string;
}

export interface ResultRecord {
  id: string;
  yuvakId: string;
  year: number;
  overallPercentage: number;
  favouriteSubject: string;
  weakSubject: string;
  remarks: string;
  createdAt: string;
  updatedAt: string;
}

export interface PointRecord {
  id: string;
  yuvakId: string;
  category: PointCategory;
  points: number;
  description: string;
  date: string;
  month: number;
  year: number;
  createdAt: string;
}

export interface AppSettings {
  id: string;
  sabhaName: string;
  sabhaLogo?: string;
  darkMode: boolean;
  updatedAt: string;
}

export interface DashboardStats {
  totalYuvaks: number;
  presentToday: number;
  absentToday: number;
  upcomingBirthdays: number;
  topPerformer: { name: string; points: number } | null;
  totalPointsAwarded: number;
}

export interface LeaderboardEntry {
  rank: number;
  yuvakId: string;
  fullName: string;
  photo?: string;
  points: number;
}

export interface BackupData {
  version: number;
  exportedAt: string;
  yuvaks: Yuvak[];
  attendance: AttendanceRecord[];
  results: ResultRecord[];
  points: PointRecord[];
  settings: AppSettings[];
}

export interface YuvakFormData {
  photo?: string;
  fullName: string;
  dob: string;
  school: string;
  standard: string;
  address: string;
  fatherName: string;
  fatherContact: string;
  motherName: string;
  motherContact: string;
  guardianName: string;
  guardianContact: string;
  karyakarta?: string;
  joinDate: string;
}

export interface ResultFormData {
  yuvakId: string;
  year: number;
  overallPercentage: number;
  favouriteSubject: string;
  weakSubject: string;
  remarks: string;
}

export interface PointFormData {
  yuvakId: string;
  category: PointCategory;
  description: string;
  date: string;
}
