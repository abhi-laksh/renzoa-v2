"use client";

import Link from "next/link";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";
import type { JobSummary } from "../../../../../api/src/features/jobs/schema";
import { cn } from "@/lib/utils";

interface Props {
  job: JobSummary;
  onDeleted?: () => void;
}

export function JobCard({ job, onDeleted }: Props) {
  const utils = trpc.useUtils();
  const deleteMut = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      onDeleted?.();
    },
  });

  return (
    <div className="group flex items-start justify-between rounded-xl border border-border bg-surface p-5 transition hover:shadow-sm">
      <div className="min-w-0 flex-1">
        <Link href={`/jobs/${job.id}`} className="block">
          <h3 className="truncate font-medium text-fg transition group-hover:text-primary">
            {job.title}
          </h3>
          <p className="mt-0.5 text-sm text-muted">{job.company}</p>
          <p className="mt-2 text-xs text-muted/70">
            {dayjs.unix(job.createdAt).format("MMM D, YYYY")}
          </p>
        </Link>
      </div>
      <div className="ml-4 flex shrink-0 flex-col items-end gap-2">
        <Link
          href={`/jobs/${job.id}`}
          className="rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-primary/20"
        >
          View
        </Link>
        <button
          onClick={() => {
            if (confirm("Delete this job?")) deleteMut.mutate({ jobId: job.id });
          }}
          disabled={deleteMut.isPending}
          className={cn(
            "rounded-lg px-3 py-1.5 text-xs text-muted transition",
            "hover:bg-red-50 hover:text-red-600 disabled:opacity-50",
          )}
        >
          {deleteMut.isPending ? "Deleting…" : "Delete"}
        </button>
      </div>
    </div>
  );
}
