import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <div className="mb-6">
        <Link href="/jobs" className="text-sm text-muted hover:text-fg">
          ← Jobs
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-fg">Add a job</h1>
        <p className="mt-1 text-sm text-muted">
          Paste the job description to unlock resume tailoring, cover letters, and interview prep.
        </p>
      </div>
      <JobForm />
    </div>
  );
}
