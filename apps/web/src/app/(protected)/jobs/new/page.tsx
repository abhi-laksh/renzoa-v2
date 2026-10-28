import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <Link
          href="/jobs"
          className="text-sm text-[var(--muted)] hover:text-[var(--fg)] transition"
        >
          ← Back to jobs
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-[var(--fg)]">Add job</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Save a job description to tailor your resume and cover letter against it.
        </p>
      </div>
      <JobForm />
    </div>
  );
}
