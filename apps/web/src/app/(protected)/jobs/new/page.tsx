import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <Link
          href="/jobs"
          className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--fg)]"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back to jobs
        </Link>
        <h1 className="text-2xl font-semibold text-[var(--fg)]">Add job</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Paste a job description to tailor your resume and cover letter against it.
        </p>
      </div>
      <JobForm />
    </div>
  );
}
