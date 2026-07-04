"use client";

import { create } from "zustand";

interface EditorStore {
  draft: string | null;
  dirty: boolean;
  lastSavedAt: number | null;
  setDraft: (v: string) => void;
  markSaved: () => void;
  reset: () => void;
}

export const useEditorStore = create<EditorStore>()((set) => ({
  draft: null,
  dirty: false,
  lastSavedAt: null,
  setDraft: (v) => set({ draft: v, dirty: true }),
  markSaved: () => set((s) => ({ dirty: false, lastSavedAt: Date.now(), draft: s.draft })),
  reset: () => set({ draft: null, dirty: false, lastSavedAt: null }),
}));
