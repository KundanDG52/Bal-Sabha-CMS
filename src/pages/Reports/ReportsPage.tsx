import { useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { exportReportToExcel, exportToCSV } from '@/services/excelService';
import { getAllYuvaks } from '@/services/yuvakService';
import { getAllAttendance } from '@/services/attendanceService';
import { getAllResults } from '@/services/resultService';
import * as pointService from '@/services/pointService';
import { formatDate } from '@/utils/date';
import {
  isBirthdayToday,
  isBirthdayThisMonth,
  formatBirthday,
} from '@/utils/birthday';
import { CATEGORY_LABELS } from '@/utils/points';

type ReportType = 'attendance' | 'results' | 'points' | 'birthdays';

export function ReportsPage() {
  const [reportType, setReportType] = useState<ReportType>('attendance');
  const [exportFormat, setExportFormat] = useState<'excel' | 'csv'>('excel');
  const [loading, setLoading] = useState(false);

  const generateReport = async () => {
    setLoading(true);
    try {
      const yuvaks = await getAllYuvaks();
      const yuvakMap = new Map(yuvaks.map((y) => [y.id, y.fullName]));
      let data: Record<string, unknown>[] = [];
      let filename = 'report';
      let sheetName = 'Report';

      switch (reportType) {
        case 'attendance': {
          const records = await getAllAttendance();
          data = records.map((r) => ({
            Yuvak: yuvakMap.get(r.yuvakId) ?? r.yuvakId,
            Date: r.date,
            Status: r.status,
          }));
          filename = 'attendance-report';
          sheetName = 'Attendance';
          break;
        }
        case 'results': {
          const results = await getAllResults();
          data = results.map((r) => ({
            Yuvak: yuvakMap.get(r.yuvakId) ?? r.yuvakId,
            Year: r.year,
            Percentage: r.overallPercentage,
            'Favourite Subject': r.favouriteSubject,
            'Weak Subject': r.weakSubject,
            Remarks: r.remarks,
          }));
          filename = 'results-report';
          sheetName = 'Results';
          break;
        }
        case 'points': {
          const points = await pointService.getAllPoints();
          data = points.map((p) => ({
            Yuvak: yuvakMap.get(p.yuvakId) ?? p.yuvakId,
            Category: CATEGORY_LABELS[p.category],
            Points: p.points,
            Description: p.description,
            Date: p.date,
          }));
          filename = 'points-report';
          sheetName = 'Points';
          break;
        }
        case 'birthdays': {
          data = yuvaks.map((y) => ({
            Name: y.fullName,
            DOB: formatDate(y.dob),
            Birthday: formatBirthday(y.dob),
            'Today?': isBirthdayToday(y.dob) ? 'Yes' : 'No',
            'This Month?': isBirthdayThisMonth(y.dob) ? 'Yes' : 'No',
            Standard: y.standard,
            School: y.school,
          }));
          filename = 'birthday-report';
          sheetName = 'Birthdays';
          break;
        }
      }

      if (exportFormat === 'excel') {
        exportReportToExcel(data, sheetName, `${filename}.xlsx`);
      } else {
        exportToCSV(data, `${filename}.csv`);
      }
      toast.success('Report exported');
    } catch {
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const reportMeta = [
    { type: 'attendance', label: 'Attendance', desc: 'All attendance records with status' },
    { type: 'results', label: 'Results', desc: 'Academic results by yuvak and year' },
    { type: 'points', label: 'Points', desc: 'Point awards and categories' },
    { type: 'birthdays', label: 'Birthdays', desc: 'Birthday list with flags' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Reports</h1>
        <p className="mt-0.5 text-sm text-slate-500">Generate and export reports</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {reportMeta.map((r) => (
          <button
            key={r.type}
            type="button"
            onClick={() => setReportType(r.type as ReportType)}
            className={`rounded-xl border p-4 text-left transition-all duration-150 ${
              reportType === r.type
                ? 'border-primary-300 bg-primary-50 shadow-sm dark:border-primary-700 dark:bg-primary-900/20'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800'
            }`}
          >
            <h3 className={`text-sm font-semibold ${reportType === r.type ? 'text-primary-700 dark:text-primary-300' : 'text-slate-800 dark:text-slate-200'}`}>
              {r.label} Report
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">{r.desc}</p>
          </button>
        ))}
      </div>

      <Card title="Export Options">
        <div className="grid max-w-sm gap-4">
          <Select
            label="Export Format"
            options={[
              { value: 'excel', label: 'Excel (.xlsx)' },
              { value: 'csv', label: 'CSV (.csv)' },
            ]}
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as 'excel' | 'csv')}
          />
          <Button onClick={generateReport} disabled={loading} size="md">
            {exportFormat === 'excel' ? (
              <FileSpreadsheet className="h-4 w-4" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {loading ? 'Generating…' : `Export ${reportMeta.find(r => r.type === reportType)?.label} Report`}
          </Button>
        </div>
      </Card>
    </div>
  );
}
