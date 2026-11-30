import { create } from 'zustand';
import type { AnalyticsRange } from '../types';

interface UsageState {
  analyticsRange: AnalyticsRange;
  setAnalyticsRange: (range: AnalyticsRange) => void;
}

export const useUsageStore = create<UsageState>((set) => ({
  analyticsRange: '14d',
  setAnalyticsRange: (analyticsRange) => set({ analyticsRange }),
}));
