"use client";

import { useState } from "react";
import Link from "next/link";
import { Briefcase, Eye, Plus, Trash2 } from "lucide-react";
import dayjs from "dayjs";
import { useDeleteJob, useJobsList } from "../hooks/useJobs";
import { DeleteJobDialog } from "./DeleteJobDialog";

interface JobsListProps {
  onNewJob: () => void;
}

export function JobsList({ onNewJob }: JobsListProps) {
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const list = useJobsList({ cursor });
  const del = useDeleteJob();
  const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null);

  if (list.isLoading) {
    return <SkeletonTable />;
  }

  if (list.isError) {
    return (
      <div
        role="alert"
        className="rounded-md border border-red-200 bg-red-50 p-6 text-sm text-red-700"
      >
        Failed to load jobs. {list.error?.message}
      </div>
    );
  }

  const items = list.data?.items ?? [];

  if (items.length === 0) {
    return <EmptyState onNewJob={onNewJob} />;
  }

  return (
    <>
      <div className="overflow-hidden rounded-lg border border-[var(--border)] bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-[var(--muted)]">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Title</th>
              <th scope="col" className="px-4 py-3 font-semibold">Company</th>
              <th scope="col" className="px-4 py-3 font-semibold">Created</th>
              <th scope="col" className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {items.map((job) => (
              <tr
                key={job.id}
                className="cursor-pointer transition-colors hover:bg-slate-50"
              >
                <td className="px-4 py-3 font-medium text-[var(--fg)]">
                  <Link
                    href={`/jobs/${job.id}`}
                    className="block focus:outline-none focus-visible:underline"
                  >
                    {job.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-[var(--muted)]">{job.company}</td>
                <td className="px-4 py-3 text-[var(--muted)]">
                  {dayjs(job.createdAt).format("MMM D, YYYY")}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/jobs/${job.id}`}
                      aria-label={`View ${job.title}`}
                      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md text-[var(--muted)] hover:bg-slate-100 hover:text-[var(--primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                    >
                      <Eye size={16} aria-hidden />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPendingDelete({ id: job.id, title: job.title })}
                      aria-label={`Delete ${job.title}`}
                      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md text-[var(--muted)] hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      <Trash2 size={16} aria-hidden />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {list.data?.nextCursor ? (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setCursor(list.data?.nextCursor ?? undefined)}
            className="min-h-[44px] cursor-pointer rounded-md border border-[var(--border)] bg-white px-4 text-sm font-medium text-[var(--fg)] transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            Load more
          </button>
        </div>
      ) : null}

      <DeleteJobDialog
        open={Boolean(pendingDelete)}
        jobTitle={pendingDelete?.title ?? ""}
        pending={del.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          try {
            await del.mutateAsync({ jobId: pendingDelete.id });
            setPendingDelete(null);
          } catch {
            // Error surface left to mutation state; modal stays open.
          }
        }}
      />
    </>
  );
}

function EmptyState({ onNewJob }: { onNewJob: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-[var(--border)] bg-white px-6 py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-md bg-indigo-50 text-[var(--primary)]">
        <Briefcase size={24} aria-hidden />
      </span>
      <div className="space-y-1">
        <h3 className="text-lg font-semibold text-[var(--fg)]">No jobs yet</h3>
        <p className="text-sm text-[var(--muted)]">
          Add a job description to start tailoring resumes and cover letters.
        </p>
      </div>
      <button
        type="button"
        onClick={onNewJob}
        className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-[var(--cta)] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cta)] focus-visible:ring-offset-2"
      >
        <Plus size={16} aria-hidden />
        Add your first job
      </button>
    </div>
  );
}

function SkeletonTable() {
  return (
    <div className="overflow-hidden rounded-lg border border-[var(--border)] bg-white">
      <div className="border-b border-[var(--border)] bg-slate-50 px-4 py-3" aria-hidden>
        <div className="h-3 w-24 rounded bg-slate-200" />
      </div>
      <div className="divide-y divide-[var(--border)]" role="status" aria-label="Loading jobs">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-4">
            <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
            <div className="h-3 w-1/4 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
            <div className="ml-auto h-3 w-24 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
          </div>
        ))}
      </div>
    </div>
  );
}
