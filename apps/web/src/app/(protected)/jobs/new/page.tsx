import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Add Job — Renzoa",
};

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <Link
          href="/jobs"
          className="mb-4 inline-block text-sm text-[#2a1a10]/60 hover:text-[#2a1a10]"
        >
          ← Back to jobs
        </Link>
        <h1 className="text-2xl font-semibold text-[#2a1a10]">Add a job</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Paste the job description to start tailoring.
        </p>
      </div>
      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-8 shadow-sm">
        <JobForm />
      </div>
    </div>
  );
}
