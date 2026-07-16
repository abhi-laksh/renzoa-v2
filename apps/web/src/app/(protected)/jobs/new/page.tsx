import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";
import { JOB_FORM_TITLE_CREATE } from "@/features/jobs/constants";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <Link
          href="/jobs"
          className="mb-4 inline-block text-sm text-[--muted] hover:text-[--fg]"
        >
          ← Back to jobs
        </Link>
        <h1 className="text-2xl font-semibold text-[--fg]">{JOB_FORM_TITLE_CREATE}</h1>
        <p className="mt-1 text-sm text-[--muted]">
          Save a job description to tailor your resume, cover letter, and prep Q&amp;A.
        </p>
      </div>
      <div className="rounded-xl border border-[--border] bg-[--surface] p-6">
        <JobForm />
      </div>
    </main>
  );
}
