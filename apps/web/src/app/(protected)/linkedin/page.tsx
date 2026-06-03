"use client";

import { useEffect, useState } from "react";
import { CheckCircle } from "lucide-react";
import {
  LinkedinSyncForm,
  type LinkedinSyncSuccess,
} from "@/features/linkedin-sync/components/LinkedinSyncForm";

const LAST_SYNC_STORAGE_KEY = "renzoa:linkedin:lastSync";

interface PersistedSync extends LinkedinSyncSuccess {
  syncedAt: number;
}

/**
 * LinkedIn sync page.
 *
 * Renders the import form, and surfaces the most recent sync result if one
 * exists (persisted in localStorage). The canonical resume JSON itself is
 * not currently returned by `linkedin.sync` (it only emits `resumeId`), so
 * the page exposes the resumeId + cached flag here. Once a `resume.get`
 * tRPC procedure exists, swap the success card for `<ParsedResumePreview />`
 * driven by `useQuery(resume.get, { id: last.resumeId })`.
 */
export default function LinkedinSyncPage() {
  const [last, setLast] = useState<PersistedSync | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LAST_SYNC_STORAGE_KEY);
      if (raw) setLast(JSON.parse(raw) as PersistedSync);
    } catch {
      // Ignore corrupt storage.
    }
  }, []);

  const handleSuccess = (result: LinkedinSyncSuccess) => {
    const next: PersistedSync = { ...result, syncedAt: Date.now() };
    setLast(next);
    try {
      window.localStorage.setItem(
        LAST_SYNC_STORAGE_KEY,
        JSON.stringify(next),
      );
    } catch {
      // Storage unavailable (private mode / quota); non-fatal.
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-fg sm:text-3xl">
          LinkedIn sync
        </h1>
        <p className="mt-1 text-sm text-muted">
          Pull your latest LinkedIn profile into a structured resume.
        </p>
      </header>

      <LinkedinSyncForm onSuccess={handleSuccess} />

      <div className="mt-6" aria-live="polite">
        {last && (
          <section
            aria-labelledby="last-sync-heading"
            className="rounded-xl border border-border bg-surface p-6"
          >
            <header className="flex items-center gap-2">
              <CheckCircle
                aria-hidden
                className="h-5 w-5 text-cta"
                strokeWidth={2}
              />
              <h2
                id="last-sync-heading"
                className="text-base font-semibold text-fg"
              >
                Last sync
              </h2>
              {last.cached && (
                <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  cached
                </span>
              )}
            </header>
            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
              <div className="flex gap-2">
                <dt className="font-medium text-fg">Resume ID</dt>
                <dd className="font-mono text-muted">{last.resumeId}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-medium text-fg">Synced at</dt>
                <dd className="text-muted">
                  {new Date(last.syncedAt).toLocaleString()}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-muted">
              Parsed resume preview will render here once the resume.get
              procedure is wired up.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
