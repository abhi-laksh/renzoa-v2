import Link from "next/link";

export const dynamic = "force-dynamic";

export default function ResumesPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--fg)]">Resumes</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Your resume library. Upload a PDF to get started.
          </p>
        </div>
        <Link
          href="/resumes/new"
          className="rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-medium text-[var(--primary-fg)] transition hover:opacity-90"
        >
          + Upload resume
        </Link>
      </div>

      <div className="mt-8 rounded-xl border border-dashed border-[var(--border)] px-6 py-12 text-center">
        <p className="text-sm text-[var(--muted)]">No resumes yet.</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Upload a PDF resume to begin.
        </p>
        <Link
          href="/resumes/new"
          className="mt-4 inline-block rounded-full bg-[var(--primary)] px-5 py-2 text-sm font-medium text-[var(--primary-fg)] transition hover:opacity-90"
        >
          Upload your resume
        </Link>
      </div>

      <div className="mt-8 border-t border-[var(--border)] pt-6">
        <Link href="/jobs" className="text-sm text-[var(--muted)] hover:text-[var(--fg)]">
          View saved jobs →
        </Link>
      </div>
    </main>
  );
}
