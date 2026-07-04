"use client";

import { useToastStore, type ToastVariant } from "@/lib/stores/toast";

export function useToast() {
  const push = useToastStore((s) => s.push);
  const dismiss = useToastStore((s) => s.dismiss);

  function toast(title: string, opts?: { description?: string; variant?: ToastVariant; durationMs?: number }) {
    push({
      title,
      description: opts?.description,
      variant: opts?.variant ?? "default",
      durationMs: opts?.durationMs ?? 4000,
    });
  }

  return { toast, dismiss };
}
