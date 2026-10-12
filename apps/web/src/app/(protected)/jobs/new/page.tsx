import Link from "next/link";
import { JobFormClient } from "@/features/jobs/components/JobFormClient";
import { HEAD } from "@/components/site/theme";

export const dynamic = "force-dynamic";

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
        <h1 className={`${HEAD} text-3xl`}>Add a job</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Paste the job description and we&apos;ll tailor your resume to it.
        </p>
      </div>
      <JobFormClient />
    </div>
  );
}
