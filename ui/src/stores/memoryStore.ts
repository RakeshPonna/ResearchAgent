import { create } from 'zustand';
import type { MemoryStateData, OpenGapItem, ProjectFileItem } from '../types';

interface MemoryStoreState {
  data: MemoryStateData | null;
  setData: (data: MemoryStateData) => void;
  togglePlanStep: (stepId: string) => void;
  removeCheckedSource: (sourceId: string) => void;
  addGap: (text: string, priority: OpenGapItem['priority']) => void;
  updateGap: (id: string, text: string) => void;
  removeGap: (id: string) => void;
  saveFile: (file: ProjectFileItem) => void;
  createFile: (name: string) => void;
  deleteFile: (id: string) => void;
  setVectorStats: (patch: Partial<MemoryStateData['vector']>) => void;
  deleteSession: (id: string) => void;
  clearWorkingMemory: () => void;
}

export const useMemoryStore = create<MemoryStoreState>((set) => ({
  data: null,
  setData: (data) => set({ data }),
  togglePlanStep: (stepId) =>
    set((state) => {
      if (!state.data) return state;
      return {
        data: {
          ...state.data,
          working: {
            ...state.data.working,
            plan: state.data.working.plan.map((p) =>
              p.id === stepId ? { ...p, completed: !p.completed } : p,
            ),
          },
        },
      };
    }),
  removeCheckedSource: (sourceId) =>
    set((state) => {
      if (!state.data) return state;
      return {
        data: {
          ...state.data,
          working: {
            ...state.data.working,
            checkedSources: state.data.working.checkedSources.filter((s) => s.id !== sourceId),
          },
        },
      };
    }),
  addGap: (text, priority) =>
    set((state) => {
      if (!state.data) return state;
      return {
        data: {
          ...state.data,
          working: {
            ...state.data.working,
            openGaps: [
              ...state.data.working.openGaps,
              { id: `gap-${Date.now()}`, text, priority },
            ],
          },
        },
      };
    }),
  updateGap: (id, text) =>
    set((state) => {
      if (!state.data) return state;
      return {
        data: {
          ...state.data,
          working: {
            ...state.data.working,
            openGaps: state.data.working.openGaps.map((g) => (g.id === id ? { ...g, text } : g)),
          },
        },
      };
    }),
  removeGap: (id) =>
    set((state) => {
      if (!state.data) return state;
      return {
        data: {
          ...state.data,
          working: {
            ...state.data.working,
            openGaps: state.data.working.openGaps.filter((g) => g.id !== id),
          },
        },
      };
    }),
  saveFile: (file) =>
    set((state) => {
      if (!state.data) return state;
      return {
        data: {
          ...state.data,
          files: state.data.files.map((f) => (f.id === file.id ? file : f)),
        },
      };
    }),
  createFile: (name) =>
    set((state) => {
      if (!state.data) return state;
      const newFile: ProjectFileItem = {
        id: `f-${Date.now()}`,
        name,
        sizeBytes: 0,
        updatedAt: new Date().toISOString().slice(0, 10),
        content: `# ${name}\n\n`,
      };
      return {
        data: {
          ...state.data,
          files: [newFile, ...state.data.files],
        },
      };
    }),
  deleteFile: (id) =>
    set((state) => {
      if (!state.data) return state;
      return {
        data: {
          ...state.data,
          files: state.data.files.filter((f) => f.id !== id),
        },
      };
    }),
  setVectorStats: (patch) =>
    set((state) => {
      if (!state.data) return state;
      return {
        data: {
          ...state.data,
          vector: { ...state.data.vector, ...patch },
        },
      };
    }),
  deleteSession: (id) =>
    set((state) => {
      if (!state.data) return state;
      return {
        data: {
          ...state.data,
          sessions: state.data.sessions.filter((s) => s.id !== id),
        },
      };
    }),
  clearWorkingMemory: () =>
    set((state) => {
      if (!state.data) return state;
      return {
        data: {
          ...state.data,
          working: {
            ...state.data.working,
            tokensUsed: 0,
            plan: [],
            checkedSources: [],
            openGaps: [],
          },
        },
      };
    }),
}));
