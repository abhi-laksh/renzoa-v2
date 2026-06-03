"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { GenerateForm } from "./GenerateForm";

export interface GenerateModalProps {
  open: boolean;
  onClose: () => void;
  onGenerated?: (qaSetId: string) => void;
}

export function GenerateModal({ open, onClose, onGenerated }: GenerateModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="generate-qa-title"
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
    >
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 cursor-pointer"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={cn(
          "relative w-full max-w-lg overflow-hidden rounded-xl border border-border bg-surface",
          "max-h-[90vh] overflow-y-auto",
        )}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2
            id="generate-qa-title"
            className="text-lg font-semibold text-fg"
          >
            Generate Q&A set
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors duration-150 ease-out hover:bg-bg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="px-5 py-5">
          <GenerateForm
            onGenerated={(id) => {
              onGenerated?.(id);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
}
