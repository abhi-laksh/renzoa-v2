import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <Link href="/jobs" className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]">
          ← Back to jobs
        </Link>
        <h1 className="mt-4 font-serif text-2xl font-semibold tracking-tight text-[#2a1a10]">
          Add a job
        </h1>
        <p className="mt-1 text-sm text-[#2a1a10]/55">
          Paste the full job description so we can tailor your resume to it.
        </p>
      </div>

      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/70 p-7 shadow-sm">
        <JobForm />
      </div>
    </div>
  );
}