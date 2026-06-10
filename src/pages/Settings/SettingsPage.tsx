import { useState, useEffect } from 'react';
import { Download, Upload, RotateCcw, Award } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/Dialog';
import { PointForm } from '@/components/forms/PointForm';
import { useSettingsStore } from '@/store/settingsStore';
import { useYuvakStore } from '@/store/yuvakStore';
import * as settingsService from '@/services/settingsService';
import * as pointService from '@/services/pointService';
import { downloadBackupJson, parseBackupFile } from '@/services/excelService';
import { compressImage } from '@/utils/image';
import type { PointFormData } from '@/types';

export function SettingsPage() {
  const { settings, updateSettings, toggleDarkMode } = useSettingsStore();
  const { yuvaks, loadYuvaks } = useYuvakStore();
  useEffect(() => {
    loadYuvaks();
  }, [loadYuvaks]);
  const [resetOpen, setResetOpen] = useState(false);
  const [pointsOpen, setPointsOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const logo = await compressImage(file, 128);
      await updateSettings({ sabhaLogo: logo });
      toast.success('Logo updated');
    }
  };

  const handleBackup = async () => {
    const backup = await settingsService.exportBackup();
    downloadBackupJson(backup);
    toast.success('Backup exported');
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const backup = await parseBackupFile(file);
      await settingsService.importBackup(backup);
      await loadYuvaks();
      toast.success('Backup restored');
      window.location.reload();
    } catch {
      toast.error('Invalid backup file');
    }
    e.target.value = '';
  };

  const handleReset = async () => {
    await settingsService.resetAllData();
    setResetOpen(false);
    toast.success('All data reset');
    window.location.reload();
  };

  const handleAwardPoints = async (data: PointFormData, customPoints?: number) => {
    await pointService.createPointFromForm(data, customPoints);
    toast.success('Points awarded');
    setPointsOpen(false);
  };

  const saveSabhaName = async () => {
    const input = document.getElementById('sabhaName') as HTMLInputElement;
    if (input?.value) {
      setSaving(true);
      await updateSettings({ sabhaName: input.value });
      setSaving(false);
      toast.success('Settings saved');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Settings</h1>
        <p className="mt-0.5 text-sm text-slate-500">Configure application preferences</p>
      </div>

      <Card title="Sabha Information">
        <div className="max-w-md space-y-5">
          <Input
            id="sabhaName"
            label="Sabha Name"
            defaultValue={settings?.sabhaName}
          />
          <Button onClick={saveSabhaName} disabled={saving}>
            {saving ? 'Saving…' : 'Save Name'}
          </Button>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Sabha Logo</label>
            <div className="flex items-center gap-4">
              {settings?.sabhaLogo ? (
                <img src={settings.sabhaLogo} alt="Logo" className="h-16 w-16 rounded-xl border border-slate-200 object-cover shadow-sm dark:border-slate-700" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm font-bold text-slate-400 dark:border-slate-600 dark:bg-slate-800">
                  BS
                </div>
              )}
              <label className="cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={handleLogo} />
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  Upload logo
                </span>
              </label>
            </div>
          </div>
        </div>
      </Card>

      <Card title="Appearance">
        <div className="flex max-w-md items-center justify-between rounded-lg border border-slate-200 p-4 dark:border-slate-700">
          <div>
            <p className="font-medium text-slate-800 dark:text-slate-200">Dark Mode</p>
            <p className="text-sm text-slate-500">Toggle light/dark theme</p>
          </div>
          <Button variant="outline" onClick={toggleDarkMode}>
            {settings?.darkMode ? 'Switch to Light' : 'Switch to Dark'}
          </Button>
        </div>
      </Card>

      <Card title="Point System" description="Point values awarded per category">
        <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-4 text-sm dark:bg-slate-800 sm:grid-cols-3">
          {[
            ['Attendance', '50'],
            ['New Yuvak', '100'],
            ['White Shirt', '50'],
            ['Discipline', '100'],
            ['85%+ Result', '200'],
            ['90%+ Result', '250'],
            ['95%+ Result', '369'],
          ].map(([label, pts]) => (
            <div key={label} className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="text-xs text-slate-500">{label}</span>
              <span className="text-xs font-bold text-primary-600 dark:text-primary-400">{pts} pts</span>
            </div>
          ))}
        </div>
        <Button onClick={() => setPointsOpen(true)}>
          <Award className="h-4 w-4" /> Award Points
        </Button>
      </Card>

      <Card title="Data Management" description="Backup, restore, or reset all data">
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={handleBackup}>
            <Download className="h-4 w-4" /> Export Backup
          </Button>
          <label>
            <input type="file" accept=".json" className="hidden" onChange={handleRestore} />
            <span className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700">
              <Upload className="h-4 w-4" /> Import Backup
            </span>
          </label>
          <Button variant="danger" onClick={() => setResetOpen(true)}>
            <RotateCcw className="h-4 w-4" /> Reset Data
          </Button>
        </div>
      </Card>

      <Dialog open={pointsOpen} onClose={() => setPointsOpen(false)} title="Award Points" size="md">
        <PointForm
          yuvaks={yuvaks}
          onSubmit={handleAwardPoints}
          onCancel={() => setPointsOpen(false)}
        />
      </Dialog>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleReset}
        title="Reset All Data"
        message="This will permanently delete all yuvaks, attendance, results, and points. This action cannot be undone."
        confirmLabel="Reset Everything"
      />
    </div>
  );
}
