import Link from "next/link";
import { JobsClient } from "@/features/jobs/components/JobsClient";
import { TINT, HEAD } from "@/components/site/theme";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className={`${HEAD} text-3xl`}>Jobs</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/60">
            Save job descriptions to tailor your resume and cover letter.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-full px-5 py-2.5 text-sm font-semibold text-[#f5ecdc] transition hover:translate-y-[-1px]"
          style={{ background: TINT }}
        >
          + New job
        </Link>
      </div>
      <JobsClient />
    </div>
  );
}
