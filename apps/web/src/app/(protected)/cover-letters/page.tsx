"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { CoverLetterList } from "@/features/cover-letter/components/CoverLetterList";
import { TailorForm } from "@/features/cover-letter/components/TailorForm";

export default function CoverLettersPage() {
  const [open, setOpen] = useState(false);

  // Esc-to-close + body scroll lock — keep the modal lightweight without
  // pulling in a dialog dep.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-fg">Cover letters</h1>
          <p className="mt-1 text-sm text-muted">
            AI-tailored cover letters for each role you apply to.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md bg-cta px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          New cover letter
        </button>
      </header>

      <CoverLetterList />

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-fg/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tailor-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col gap-6 overflow-y-auto rounded-xl border border-border bg-surface p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="tailor-title" className="text-xl font-semibold text-fg">
                  New cover letter
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Pick a resume and a job. We'll tailor the letter to the JD.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-md border border-border bg-surface px-3 text-sm font-medium text-muted transition-colors hover:text-fg"
                aria-label="Close dialog"
              >
                Close
              </button>
            </div>
            <TailorForm onSuccess={() => undefined} />
          </div>
        </div>
      )}
    </div>
  );
}
