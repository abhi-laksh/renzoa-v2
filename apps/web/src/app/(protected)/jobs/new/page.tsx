import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <Link href="/jobs" className="text-xs text-[#2a1a10]/50 hover:text-[#2a1a10]">
        ← Jobs
      </Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Add a job</h1>
      <p className="mt-1 text-sm text-[#2a1a10]/60">
        Paste the job description. We will use it to tailor your resume and generate a cover letter.
      </p>

      <div className="mt-8 rounded-3xl border border-white/70 bg-white/55 p-8 backdrop-blur">
        <JobForm />
      </div>
    </div>
  );
}
