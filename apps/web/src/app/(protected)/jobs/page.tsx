"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import dayjs from "dayjs";

export default function JobsPage() {
  const { data, isLoading, error } = trpc.jobs.list.useQuery({ limit: 50 });

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold text-[#2a1a10]">Jobs</h1>
        <Link
          href="/jobs/new"
          className="rounded-lg bg-[#5a3825] px-4 py-2 text-sm font-medium text-[#fdf8ec] transition hover:bg-[#3a2517]"
        >
          + Add job
        </Link>
      </div>

      <div className="mt-8">
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-[#e9dcc1]" />
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Failed to load jobs: {error.message}
          </div>
        )}

        {data && data.items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#d9c9ad] bg-[#fdf8ec] p-12 text-center">
            <p className="font-serif text-xl italic text-[#7a6553]">No jobs saved yet.</p>
            <p className="mt-2 text-sm text-[#7a6553]">
              Save a job description to use it for tailoring, cover letters, and interview prep.
            </p>
            <Link
              href="/jobs/new"
              className="mt-6 inline-block rounded-lg bg-[#5a3825] px-5 py-2.5 text-sm font-medium text-[#fdf8ec]"
            >
              Add your first job
            </Link>
          </div>
        )}

        {data && data.items.length > 0 && (
          <div className="space-y-3">
            {data.items.map((job) => (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="block rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-5 transition hover:border-[#5a3825]/40 hover:bg-white"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-semibold text-[#2a1a10]">{job.title}</div>
                    <div className="mt-0.5 text-sm text-[#7a6553]">{job.company}</div>
                  </div>
                  <div className="shrink-0 font-mono text-xs text-[#7a6553]">
                    {dayjs(job.createdAt).format("MMM D, YYYY")}
                  </div>
                </div>
                {job.url && (
                  <div className="mt-2 truncate font-mono text-xs text-[#c89a6a]">{job.url}</div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
