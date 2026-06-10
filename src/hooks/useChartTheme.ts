import { useSettingsStore } from '@/store/settingsStore';

export function useChartTheme() {
  const dark = useSettingsStore((s) => s.settings?.darkMode ?? false);
  return {
    dark,
    grid: dark ? 'rgba(139,92,246,0.12)' : '#e2e8f0',
    axis: dark ? '#64748b' : '#94a3b8',
    tooltipBg: dark ? '#110c22' : '#ffffff',
    tooltipBorder: dark ? 'rgba(139,92,246,0.35)' : '#e2e8f0',
    tooltipText: dark ? '#e2e8f0' : '#1e293b',
    tooltipLabel: dark ? '#a78bfa' : '#7c3aed',
  };
}
