"use client";

import { useEffect, useRef } from "react";
import { useEditorStore } from "@/lib/stores/editor";
import { useDebounce } from "./useDebounce";

interface Options<T> {
  value: T;
  delayMs?: number;
  onSave: (value: T) => Promise<void>;
  enabled?: boolean;
}

export function useAutosave<T>({ value, delayMs = 1500, onSave, enabled = true }: Options<T>) {
  const debounced = useDebounce(value, delayMs);
  const { dirty, markSaved } = useEditorStore();
  const lastSaved = useRef<T>(debounced);

  useEffect(() => {
    if (!enabled || !dirty) return;
    if (debounced === lastSaved.current) return;
    lastSaved.current = debounced;
    onSave(debounced).then(markSaved).catch(() => {});
  }, [debounced, dirty, enabled, onSave, markSaved]);
}
