import { create } from "zustand";

interface AppShellState {
  shellReady: boolean;
  setShellReady: (ready: boolean) => void;
}

export const useAppShellStore = create<AppShellState>((set) => ({
  shellReady: true,
  setShellReady: (shellReady) => set({ shellReady }),
}));
