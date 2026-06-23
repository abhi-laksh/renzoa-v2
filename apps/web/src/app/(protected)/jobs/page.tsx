import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Your jobs</h1>
        <Link
          href="/jobs/new"
          className="inline-flex items-center rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black/85"
        >
          Add job
        </Link>
      </div>
      <div className="mt-8">
        <JobList />
      </div>
    </main>
  );
}
