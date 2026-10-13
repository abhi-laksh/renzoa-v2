import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Add job — Renzoa",
};

export default function NewJobPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8">
        <Link href="/jobs" className="text-sm text-neutral-400 hover:text-neutral-600 transition-colors">
          ← Back to jobs
        </Link>
        <h1 className="mt-4 text-2xl font-semibold text-neutral-900">Add a job</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Save a job description to tailor your resume and generate cover letters.
        </p>
      </div>
      <JobForm />
    </main>
  );
}
