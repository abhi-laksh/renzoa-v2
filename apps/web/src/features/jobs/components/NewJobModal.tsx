"use client";

import { useEffect, useRef } from "react";
import { JobForm } from "./JobForm";

interface NewJobModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (jobId: string) => void;
}

export function NewJobModal({ open, onClose, onCreated }: NewJobModalProps) {
  const lastFocused = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    lastFocused.current = (document.activeElement as HTMLElement) ?? null;
    const firstInput = containerRef.current?.querySelector<HTMLElement>("input, textarea, button");
    firstInput?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lastFocused.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-job-title"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4 py-10"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={containerRef}
        className="w-full max-w-2xl rounded-lg border border-[var(--border)] bg-white p-6"
      >
        <header className="mb-6">
          <h2 id="new-job-title" className="text-xl font-semibold text-[var(--fg)]">
            New job
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Paste the job description and we'll keep it ready for tailoring.
          </p>
        </header>
        <JobForm onCancel={onClose} onCreated={onCreated} />
      </div>
    </div>
  );
}
