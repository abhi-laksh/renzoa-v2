import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-6">
        <Link href="/jobs" className="text-sm text-neutral-500 hover:text-neutral-700">
          ← Back to jobs
        </Link>
      </div>
      <h1 className="text-2xl font-semibold text-neutral-900">Save a job</h1>
      <p className="mt-1 mb-8 text-sm text-neutral-500">
        Paste a job description to use it for tailoring your resume and generating cover letters.
      </p>
      <JobForm />
    </main>
  );
}
