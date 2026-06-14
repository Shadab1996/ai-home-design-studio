import { create } from "zustand";
import { api } from "../api/client";
import type { CatalogItem, Project, Step } from "../types";

interface AppState {
  project: Project | null;
  catalog: CatalogItem[];
  step: Step;
  selectedRoomId: string | null;
  selectedItemId: string | null;
  loading: boolean;
  error: string | null;

  setStep: (step: Step) => void;
  selectRoom: (roomId: string | null) => void;
  selectItem: (itemId: string | null) => void;
  setProject: (project: Project) => void;

  init: () => Promise<void>;
  startFromVideo: (file: File) => Promise<void>;
  startFromFloorPlan: (file: File) => Promise<void>;
}

function deriveStep(project: Project | null): Step {
  if (!project || !project.floorplan) return "upload";
  if (project.status === "designing" || project.status === "done")
    return "design";
  return "review";
}

export const useAppStore = create<AppState>((set, get) => ({
  project: null,
  catalog: [],
  step: "upload",
  selectedRoomId: null,
  selectedItemId: null,
  loading: false,
  error: null,

  setStep: (step) => set({ step }),
  selectRoom: (roomId) => set({ selectedRoomId: roomId }),
  selectItem: (itemId) => set({ selectedItemId: itemId }),
  setProject: (project) =>
    set({ project, step: deriveStep(project) }),

  init: async () => {
    set({ loading: true, error: null });
    try {
      const [project, catalog] = await Promise.all([
        api.createProject(),
        api.getCatalog(),
      ]);
      set({ project, catalog, step: deriveStep(project) });
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ loading: false });
    }
  },

  startFromVideo: async (file) => {
    const { project } = get();
    if (!project) return;
    set({ loading: true, error: null });
    try {
      const updated = await api.uploadVideo(project.id, file);
      set({ project: updated, step: deriveStep(updated) });
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ loading: false });
    }
  },

  startFromFloorPlan: async (file) => {
    const { project } = get();
    if (!project) return;
    set({ loading: true, error: null });
    try {
      const updated = await api.uploadFloorPlan(project.id, file);
      set({ project: updated, step: deriveStep(updated) });
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ loading: false });
    }
  },
}));
