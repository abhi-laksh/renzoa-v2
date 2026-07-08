"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";

interface JobDetailViewProps {
  jobId: string;
}

export function JobDetailView({ jobId }: JobDetailViewProps) {
  const router = useRouter();
  const utils = trpc.useUtils();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId });

  const deleteMut = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-64 animate-pulse rounded bg-[var(--border)]" />
        <div className="h-4 w-32 animate-pulse rounded bg-[var(--border)]" />
        <div className="mt-4 h-40 animate-pulse rounded-xl bg-[var(--border)]" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error?.message ?? "Job not found"}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--fg)]">{job.title}</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {job.company}
            {job.url && (
              <>
                {" · "}
                <a
                  href={job.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-[var(--primary)]"
                >
                  {new URL(job.url).hostname}
                </a>
              </>
            )}
          </p>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            Saved {dayjs(job.createdAt).format("MMMM D, YYYY")}
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          {confirmDelete ? (
            <>
              <button
                type="button"
                onClick={() => deleteMut.mutate({ jobId })}
                disabled={deleteMut.isPending}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {deleteMut.isPending ? "Deleting…" : "Confirm delete"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--fg)] transition hover:bg-[var(--border)]/40"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
          Job description
        </h2>
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[var(--fg)]">
          {job.jdText}
        </pre>
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
          Tailored artifacts
        </h2>
        <div className="space-y-3">
          <ArtifactGroup label="Tailored resumes" count={job.tailoredResumes.length} href={`/resumes?jobId=${jobId}`} />
          <ArtifactGroup label="Cover letters" count={job.coverLetters.length} href={`/cover-letters/new?jobId=${jobId}`} />
          <ArtifactGroup label="Interview Q&A sets" count={job.qaSets.length} href="#" />
          <ArtifactGroup label="Concept topic sets" count={job.topicSets.length} href="#" />
        </div>
      </section>
    </div>
  );
}

function ArtifactGroup({
  label,
  count,
  href,
}: {
  label: string;
  count: number;
  href: string;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-[var(--fg)]">
        {label}{" "}
        <span className="ml-1 rounded-full bg-[var(--border)]/50 px-1.5 py-0.5 text-xs text-[var(--muted)]">
          {count}
        </span>
      </span>
      <a
        href={href}
        className="text-[var(--primary)] underline underline-offset-2 hover:opacity-75"
      >
        {count === 0 ? "Generate" : "View all"}
      </a>
    </div>
  );
}
