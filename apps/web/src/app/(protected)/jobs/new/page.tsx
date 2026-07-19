import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "New job — Renzoa",
};

export default function NewJobPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <div className="mb-8">
        <Link
          href="/jobs"
          className="text-sm text-neutral-500 hover:text-neutral-800"
        >
          ← Jobs
        </Link>
        <h1 className="mt-3 text-3xl font-semibold text-neutral-900">Save a job</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Paste a job description to use it when tailoring resumes, cover letters, and interview prep.
        </p>
      </div>
      <JobForm />
    </main>
  );
}
