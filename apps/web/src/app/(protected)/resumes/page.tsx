import Link from "next/link";

export const dynamic = "force-dynamic";

export default function ResumesPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--fg)]">Resumes</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Upload a PDF or import from LinkedIn to get started
          </p>
        </div>
        <Link
          href="/resumes/new"
          className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-fg)] transition hover:opacity-90"
        >
          + Add resume
        </Link>
      </div>

      <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-[var(--border)] py-16 text-center">
        <div className="grid size-12 place-items-center rounded-full bg-[var(--border)]/40">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--muted)]">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </div>
        <div>
          <p className="font-medium text-[var(--fg)]">No resumes yet</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Upload a PDF or sync from LinkedIn to create your first resume
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/resumes/new"
            className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-fg)] transition hover:opacity-90"
          >
            Upload PDF
          </Link>
          <Link
            href="/profile"
            className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--fg)] transition hover:bg-[var(--border)]/40"
          >
            Sync from LinkedIn
          </Link>
        </div>
      </div>
    </div>
  );
}
