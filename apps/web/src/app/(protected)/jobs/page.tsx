"use client";

export const dynamic = "force-dynamic";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { formatDate } from "@/lib/utils";

export default function JobsPage() {
  const { data, isLoading, isError } = trpc.jobs.list.useQuery({});

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-neutral-900">Your jobs</h1>
        <Link
          href="/jobs/new"
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 transition"
        >
          + Add job
        </Link>
      </div>

      {isLoading && (
        <div className="mt-8 space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-16 animate-pulse rounded-xl bg-neutral-100" />
          ))}
        </div>
      )}

      {isError && (
        <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Failed to load jobs. Please refresh.
        </div>
      )}

      {!isLoading && !isError && data?.items.length === 0 && (
        <div className="mt-16 flex flex-col items-center gap-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 text-2xl">
            💼
          </div>
          <p className="text-neutral-500">No jobs saved yet.</p>
          <Link
            href="/jobs/new"
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 transition"
          >
            Add your first job
          </Link>
        </div>
      )}

      {!isLoading && !isError && data && data.items.length > 0 && (
        <ul className="mt-6 space-y-3">
          {data.items.map((job) => (
            <li key={job.id}>
              <Link
                href={`/jobs/${job.id}`}
                className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-5 py-4 hover:border-neutral-400 transition"
              >
                <div>
                  <p className="font-medium text-neutral-900">{job.title}</p>
                  <p className="mt-0.5 text-sm text-neutral-500">{job.company}</p>
                </div>
                <p className="text-xs text-neutral-400">{formatDate(new Date(job.createdAt))}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
