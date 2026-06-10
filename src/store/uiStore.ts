import { create } from 'zustand';

interface UIState {
  sidebarOpen: boolean;
  globalSearch: string;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setGlobalSearch: (q: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  globalSearch: '',
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setGlobalSearch: (q) => set({ globalSearch: q }),
}));
