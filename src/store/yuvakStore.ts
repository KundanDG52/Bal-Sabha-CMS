import { create } from 'zustand';
import type { Yuvak } from '@/types';
import * as yuvakService from '@/services/yuvakService';

interface YuvakState {
  yuvaks: Yuvak[];
  loading: boolean;
  searchQuery: string;
  standardFilter: string;
  loadYuvaks: () => Promise<void>;
  setSearchQuery: (q: string) => void;
  setStandardFilter: (s: string) => void;
  getFilteredYuvaks: () => Yuvak[];
}

export const useYuvakStore = create<YuvakState>((set, get) => ({
  yuvaks: [],
  loading: false,
  searchQuery: '',
  standardFilter: '',
  loadYuvaks: async () => {
    set({ loading: true });
    const yuvaks = await yuvakService.getAllYuvaks();
    set({ yuvaks, loading: false });
  },
  setSearchQuery: (q) => set({ searchQuery: q }),
  setStandardFilter: (s) => set({ standardFilter: s }),
  getFilteredYuvaks: () => {
    const { yuvaks, searchQuery, standardFilter } = get();
    let filtered = yuvaks;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (y) =>
          y.fullName.toLowerCase().includes(q) ||
          y.school.toLowerCase().includes(q) ||
          y.standard.toLowerCase().includes(q)
      );
    }
    if (standardFilter) {
      filtered = filtered.filter((y) => y.standard === standardFilter);
    }
    return filtered;
  },
}));
