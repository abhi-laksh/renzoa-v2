import Link from "next/link";
import { createServerTrpc } from "@/lib/trpc/server";

export const dynamic = "force-dynamic";

export default async function JobsPage() {
  const trpc = await createServerTrpc();
  let jobs: Awaited<ReturnType<typeof trpc.jobs.list.query>>["items"] = [];

  try {
    const result = await trpc.jobs.list.query({ limit: 50 });
    jobs = result.items;
  } catch {
    // show empty state on error
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold">Jobs</h1>
        <Link
          href="/jobs/new"
          className="rounded-md bg-neutral-900 dark:bg-white px-4 py-2 text-sm font-medium text-white dark:text-neutral-900 hover:opacity-90 transition-opacity"
        >
          Add job
        </Link>
      </div>

      {jobs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700 py-16 text-center">
          <p className="text-sm text-neutral-500">No jobs yet. Add a job description to get started.</p>
          <Link
            href="/jobs/new"
            className="mt-4 inline-block text-sm underline underline-offset-2 text-neutral-700 dark:text-neutral-300"
          >
            Add your first job
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {jobs.map((job) => (
            <li key={job.id}>
              <Link
                href={`/jobs/${job.id}`}
                className="flex items-start gap-4 py-4 hover:bg-neutral-50 dark:hover:bg-neutral-900 -mx-2 px-2 rounded-md transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{job.title}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">{job.company}</p>
                </div>
                <time className="text-xs text-neutral-400 shrink-0 mt-0.5">
                  {new Date(job.createdAt).toLocaleDateString()}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
