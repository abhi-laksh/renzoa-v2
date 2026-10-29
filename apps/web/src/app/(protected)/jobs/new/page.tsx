import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-6">
        <Link
          href="/jobs"
          className="text-xs text-[var(--muted)] hover:text-[var(--fg)] transition"
        >
          ← Back to jobs
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-[var(--fg)]">Add a job</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Paste the full job description. It will be used to tailor your resume and cover letter.
        </p>
      </div>
      <JobForm />
    </div>
  );
}
