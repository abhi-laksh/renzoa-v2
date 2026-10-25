import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">Jobs</h1>
          <p className="mt-1 text-sm text-[#7a6553]">Save job descriptions to target with AI tailoring.</p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-lg bg-[#5a3825] px-4 py-2 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90"
        >
          + Add job
        </Link>
      </div>
      <JobList />
    </div>
  );
}
