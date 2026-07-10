import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <Link href="/jobs" className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]">
          ← Jobs
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-[#2a1a10]">Add a job</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Save a job description to tailor your resume and generate a cover letter.
        </p>
      </div>
      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6">
        <JobForm />
      </div>
    </div>
  );
}
