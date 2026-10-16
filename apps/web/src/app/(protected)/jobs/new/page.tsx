import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8">
        <Link href="/jobs" className="text-sm text-neutral-500 hover:underline">
          ← Back to jobs
        </Link>
        <h1 className="mt-3 text-2xl font-semibold">Add a job</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Paste the job description to use it for tailoring, cover letters, and interview prep.
        </p>
      </div>
      <JobForm />
    </main>
  );
}
