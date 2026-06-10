import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ErrorBoundary } from './ErrorBoundary';
import { Layout } from './Layout';
import { DashboardPage } from '@/pages/Dashboard/DashboardPage';
import { YuvaksPage } from '@/pages/Yuvaks/YuvaksPage';
import { AttendancePage } from '@/pages/Attendance/AttendancePage';
import { ResultsPage } from '@/pages/Results/ResultsPage';
import { LeaderboardPage } from '@/pages/Leaderboard/LeaderboardPage';
import { BirthdaysPage } from '@/pages/Birthdays/BirthdaysPage';
import { ReportsPage } from '@/pages/Reports/ReportsPage';
import { SettingsPage } from '@/pages/Settings/SettingsPage';
import { KaryakartaPage } from '@/pages/Karyakarta/KaryakartaPage';
import { useSettingsStore } from '@/store/settingsStore';
import { ensureDefaultSettings } from '@/database/db';

export function App() {
  const loadSettings = useSettingsStore((s) => s.loadSettings);

  useEffect(() => {
    ensureDefaultSettings().then(() => loadSettings());
  }, [loadSettings]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="yuvaks" element={<YuvaksPage />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="results" element={<ResultsPage />} />
            <Route path="leaderboard" element={<LeaderboardPage />} />
            <Route path="birthdays" element={<BirthdaysPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="karyakarta" element={<KaryakartaPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Routes>
        <Toaster richColors position="top-right" closeButton />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
