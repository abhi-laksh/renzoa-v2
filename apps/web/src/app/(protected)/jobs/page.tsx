import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";
export const metadata = { title: "Jobs — Renzoa" };

export default function JobsPage() {
  return (
    <div className="max-w-5xl">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-serif text-3xl tracking-tight text-[#2a1a10]">Jobs</h1>
        <Link
          href="/jobs/new"
          className="rounded-full bg-[#5a3825] px-5 py-2 text-sm font-medium text-white hover:bg-[#5a3825]/85"
        >
          + New job
        </Link>
      </div>
      <JobList />
    </div>
  );
}
