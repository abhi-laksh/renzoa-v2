"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./JobCard";
import { JOBS_EMPTY_STATE, JOBS_LABELS } from "../constants";

export function JobList() {
  const { data, isLoading, error } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-xl border animate-pulse"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-red-600">Failed to load jobs: {error.message}</p>
    );
  }

  const items = data?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="rounded-xl border p-10 text-center" style={{ borderColor: "var(--border)" }}>
        <p className="text-sm font-semibold">{JOBS_EMPTY_STATE.title}</p>
        <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
          {JOBS_EMPTY_STATE.body}
        </p>
        <Link
          href="/jobs/new"
          className="mt-5 inline-block rounded-lg px-5 py-2 text-sm font-semibold"
          style={{ background: "var(--primary)", color: "var(--primary-fg)" }}
        >
          {JOBS_EMPTY_STATE.cta}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  );
}
