"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./JobCard";

export function JobList() {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const utils = trpc.useUtils();

  const { data, isLoading, error } = trpc.jobs.list.useQuery({ limit: 50 });

  const deleteMut = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      setDeletingId(null);
    },
  });

  function handleDelete(id: string) {
    if (!confirm("Delete this job?")) return;
    setDeletingId(id);
    deleteMut.mutate({ jobId: id });
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-lg bg-[var(--border)]"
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

  if (!data?.items.length) {
    return (
      <div className="rounded-lg border border-dashed border-[var(--border)] py-16 text-center">
        <p className="text-sm text-[var(--muted)]">No saved jobs yet.</p>
        <p className="mt-1 text-xs text-[var(--muted)]">
          Save a job description to start tailoring your resume.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.items.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          onDelete={handleDelete}
          isDeleting={deletingId === job.id}
        />
      ))}
    </div>
  );
}
