"use client";

import { useAppShellStore } from "@/stores/app-shell.store";

export function useAppReady() {
  const shellReady = useAppShellStore((state) => state.shellReady);

  return {
    shellReady,
  };
}
