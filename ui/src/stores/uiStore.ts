import { create } from 'zustand';
import { MOCK_PROJECTS } from '../data/mock';
import { USE_MOCK } from '../services/api';

interface UiState {
  activeProjectId: string;
  sidebarCollapsed: boolean;
  setActiveProjectId: (id: string) => void;
  toggleSidebar: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  activeProjectId: USE_MOCK ? MOCK_PROJECTS[0].id : '',
  sidebarCollapsed: false,
  setActiveProjectId: (activeProjectId) => set({ activeProjectId }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
}));
