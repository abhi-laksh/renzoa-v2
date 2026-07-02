"use client";

import Link from "next/link";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";

export default function JobsPage() {
  const jobsQuery = trpc.jobs.list.useQuery({ limit: 20 });

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold text-fg">Jobs</h1>
        <Link
          href="/jobs/new"
          className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg transition-colors hover:bg-accent focus:outline-none focus:ring-2 focus:ring-primary"
        >
          Add Job
        </Link>
      </div>

      <div className="mt-8">
        {jobsQuery.isLoading ? (
          <JobListSkeleton />
        ) : jobsQuery.isError ? (
          <div className="rounded-lg border border-border bg-surface px-6 py-10 text-center">
            <p className="text-sm text-muted">
              Something went wrong loading your jobs.
            </p>
            <button
              type="button"
              onClick={() => jobsQuery.refetch()}
              className="mt-4 inline-flex items-center rounded-lg border border-border bg-bg px-4 py-2 text-sm font-medium text-fg transition-colors hover:bg-surface"
            >
              Try again
            </button>
          </div>
        ) : jobsQuery.data && jobsQuery.data.items.length > 0 ? (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {jobsQuery.data.items.map((job) => (
              <li key={job.id}>
                <Link
                  href={`/jobs/${job.id}`}
                  className="group block h-full rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <p className="line-clamp-2 font-semibold text-fg group-hover:text-primary">
                    {job.title}
                  </p>
                  <p className="mt-1 text-sm text-muted">{job.company}</p>
                  <p className="mt-4 text-xs text-muted">
                    Added {dayjs(job.createdAt).format("MMM D, YYYY")}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-surface px-6 py-16 text-center">
            <p className="text-lg font-medium text-fg">No jobs yet</p>
            <p className="mt-2 text-sm text-muted">
              Add a job description to start tailoring your resume.
            </p>
            <Link
              href="/jobs/new"
              className="mt-6 inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg transition-colors hover:bg-accent focus:outline-none focus:ring-2 focus:ring-primary"
            >
              Create your first job
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function JobListSkeleton() {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, i) => (
        <li
          key={i}
          className="h-32 animate-pulse rounded-xl border border-border bg-surface p-5"
        >
          <div className="h-4 w-3/4 rounded bg-border" />
          <div className="mt-3 h-3 w-1/2 rounded bg-border" />
          <div className="mt-6 h-3 w-1/3 rounded bg-border" />
        </li>
      ))}
    </ul>
  );
}
