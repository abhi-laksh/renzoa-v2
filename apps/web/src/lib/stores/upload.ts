"use client";

import { create } from "zustand";

export type UploadStatus = "idle" | "uploading" | "parsing" | "done" | "error";

export interface UploadEntry {
  uploadId: string;
  fileName: string;
  status: UploadStatus;
  progress: number;
  error: string | null;
  abort: AbortController | null;
}

interface UploadStore {
  uploads: Record<string, UploadEntry>;
  add: (entry: Omit<UploadEntry, "abort"> & { abort: AbortController | null }) => void;
  update: (uploadId: string, patch: Partial<UploadEntry>) => void;
  remove: (uploadId: string) => void;
  clear: () => void;
}

export const useUploadStore = create<UploadStore>()((set) => ({
  uploads: {},
  add: (entry) =>
    set((s) => ({ uploads: { ...s.uploads, [entry.uploadId]: entry } })),
  update: (uploadId, patch) =>
    set((s) => ({
      uploads: {
        ...s.uploads,
        [uploadId]: s.uploads[uploadId] ? { ...s.uploads[uploadId]!, ...patch } : s.uploads[uploadId]!,
      },
    })),
  remove: (uploadId) =>
    set((s) => {
      const next = { ...s.uploads };
      delete next[uploadId];
      return { uploads: next };
    }),
  clear: () => set({ uploads: {} }),
}));
