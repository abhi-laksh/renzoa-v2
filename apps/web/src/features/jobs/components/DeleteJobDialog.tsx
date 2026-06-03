"use client";

import { useEffect, useRef } from "react";
import { Trash2 } from "lucide-react";

interface DeleteJobDialogProps {
  open: boolean;
  jobTitle: string;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteJobDialog({
  open,
  jobTitle,
  pending,
  onCancel,
  onConfirm,
}: DeleteJobDialogProps) {
  const confirmRef = useRef<HTMLButtonElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    lastFocused.current = (document.activeElement as HTMLElement) ?? null;
    confirmRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lastFocused.current?.focus?.();
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-job-title"
      aria-describedby="delete-job-desc"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md rounded-lg border border-[var(--border)] bg-white p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-red-50 text-red-600">
            <Trash2 size={18} aria-hidden />
          </span>
          <div className="flex-1">
            <h2 id="delete-job-title" className="text-base font-semibold text-[var(--fg)]">
              Delete job?
            </h2>
            <p id="delete-job-desc" className="mt-1 text-sm text-[var(--muted)]">
              This will permanently remove
              <span className="font-medium text-[var(--fg)]"> {jobTitle}</span> and its linked
              artifacts. This action cannot be undone.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="min-h-[44px] cursor-pointer rounded-md border border-[var(--border)] bg-white px-4 text-sm font-medium text-[var(--fg)] transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            disabled={pending}
            aria-busy={pending}
            className="min-h-[44px] cursor-pointer rounded-md bg-red-600 px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
          >
            {pending ? "Deleting…" : "Delete job"}
          </button>
        </div>
      </div>
    </div>
  );
}
