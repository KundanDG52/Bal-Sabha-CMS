import * as XLSX from 'xlsx';
import type { Yuvak, BackupData } from '@/types';
import type { YuvakFormData } from '@/types';
const YUVAK_HEADERS = [
  'fullName',
  'dob',
  'school',
  'standard',
  'address',
  'fatherName',
  'fatherContact',
  'motherName',
  'motherContact',
  'guardianName',
  'guardianContact',
  'joinDate',
] as const;

export function exportYuvaksToExcel(yuvaks: Yuvak[], filename = 'yuvaks.xlsx'): void {
  const data = yuvaks.map((y) => ({
    fullName: y.fullName,
    dob: y.dob,
    age: y.age,
    school: y.school,
    standard: y.standard,
    address: y.address,
    fatherName: y.fatherName,
    fatherContact: y.fatherContact,
    motherName: y.motherName,
    motherContact: y.motherContact,
    guardianName: y.guardianName,
    guardianContact: y.guardianContact,
    joinDate: y.joinDate,
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Yuvaks');
  XLSX.writeFile(wb, filename);
}

export function importYuvaksFromExcel(file: File): Promise<YuvakFormData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet);
        const yuvaks: YuvakFormData[] = rows.map((row) => ({
          fullName: String(row.fullName ?? row['Full Name'] ?? ''),
          dob: String(row.dob ?? row.DOB ?? ''),
          school: String(row.school ?? row.School ?? ''),
          standard: String(row.standard ?? row.Standard ?? ''),
          address: String(row.address ?? row.Address ?? ''),
          fatherName: String(row.fatherName ?? row['Father Name'] ?? ''),
          fatherContact: String(row.fatherContact ?? row['Father Contact'] ?? ''),
          motherName: String(row.motherName ?? row['Mother Name'] ?? ''),
          motherContact: String(row.motherContact ?? row['Mother Contact'] ?? ''),
          guardianName: String(row.guardianName ?? row['Guardian Name'] ?? ''),
          guardianContact: String(row.guardianContact ?? row['Guardian Contact'] ?? ''),
          joinDate: String(row.joinDate ?? row['Join Date'] ?? new Date().toISOString().split('T')[0]),
        }));
        resolve(yuvaks.filter((y) => y.fullName.trim()));
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

export function exportReportToExcel(
  data: Record<string, unknown>[],
  sheetName: string,
  filename: string
): void {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, filename);
}

export function exportToCSV(data: Record<string, unknown>[], filename: string): void {
  const ws = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function downloadBackupJson(backup: BackupData): void {
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json',
  });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `bal-sabha-backup-${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function parseBackupFile(file: File): Promise<BackupData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string) as BackupData;
        if (!data.yuvaks || !data.version) {
          reject(new Error('Invalid backup file format'));
          return;
        }
        resolve(data);
      } catch {
        reject(new Error('Failed to parse backup file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read backup file'));
    reader.readAsText(file);
  });
}

export { YUVAK_HEADERS };
