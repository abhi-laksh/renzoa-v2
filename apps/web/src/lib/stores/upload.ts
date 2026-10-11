import { create } from "zustand";

export type UploadStatus = "idle" | "uploading" | "done" | "error";

export interface UploadEntry {
  progress: number;
  status: UploadStatus;
  error?: string;
}

interface UploadState {
  uploads: Record<string, UploadEntry>;
  setUpload: (id: string, data: Partial<UploadEntry>) => void;
  clearUpload: (id: string) => void;
}

const EMPTY_ENTRY: UploadEntry = { progress: 0, status: "idle" };

export const useUploadStore = create<UploadState>()((set) => ({
  uploads: {},
  setUpload: (id, data) =>
    set((state) => ({
      uploads: {
        ...state.uploads,
        [id]: { ...(state.uploads[id] ?? EMPTY_ENTRY), ...data },
      },
    })),
  clearUpload: (id) =>
    set((state) => {
      const rest = { ...state.uploads };
      delete rest[id];
      return { uploads: rest };
    }),
}));
