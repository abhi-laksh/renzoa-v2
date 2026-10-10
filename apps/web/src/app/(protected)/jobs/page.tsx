import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--fg)]">Jobs</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Saved job descriptions to tailor your resume against.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-medium text-[var(--primary-fg)] transition hover:opacity-90"
        >
          + Add job
        </Link>
      </div>

      <div className="mt-8">
        <JobList />
      </div>

      <div className="mt-8 border-t border-[var(--border)] pt-6">
        <Link
          href="/resumes"
          className="text-sm text-[var(--muted)] hover:text-[var(--fg)]"
        >
          ← Back to resumes
        </Link>
      </div>
    </main>
  );
}
