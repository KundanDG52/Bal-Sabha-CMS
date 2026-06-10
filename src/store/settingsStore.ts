import { create } from 'zustand';
import type { AppSettings } from '@/types';
import * as settingsService from '@/services/settingsService';

interface SettingsState {
  settings: AppSettings | null;
  loading: boolean;
  loadSettings: () => Promise<void>;
  updateSettings: (
    updates: Partial<Pick<AppSettings, 'sabhaName' | 'sabhaLogo' | 'darkMode'>>
  ) => Promise<void>;
  toggleDarkMode: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: null,
  loading: true,
  loadSettings: async () => {
    set({ loading: true });
    const settings = await settingsService.getSettings();
    set({ settings, loading: false });
    applyDarkMode(settings.darkMode);
  },
  updateSettings: async (updates) => {
    const updated = await settingsService.updateSettings(updates);
    set({ settings: updated });
    if (updates.darkMode !== undefined) {
      applyDarkMode(updated.darkMode);
    }
  },
  toggleDarkMode: async () => {
    const current = get().settings;
    if (!current) return;
    await get().updateSettings({ darkMode: !current.darkMode });
  },
}));

function applyDarkMode(dark: boolean) {
  if (dark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}
