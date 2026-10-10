import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8">
        <Link
          href="/jobs"
          className="text-sm text-[var(--muted)] hover:text-[var(--fg)]"
        >
          ← Back to jobs
        </Link>
        <h1 className="mt-4 text-2xl font-semibold text-[var(--fg)]">Add a job</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Paste a job description to save it and use it for resume tailoring.
        </p>
      </div>

      <JobForm />
    </main>
  );
}
