"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";

export default function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = React.use(params);
  const router = useRouter();
  const utils = trpc.useUtils();

  const jobQuery = trpc.jobs.get.useQuery({ jobId: id });

  const deleteMut = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  const onDelete = () => {
    if (
      window.confirm(
        "Delete this job? This will remove the job and its details.",
      )
    ) {
      deleteMut.mutate({ jobId: id });
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-10">
      <Link
        href="/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-fg"
      >
        <BackIcon className="size-4" />
        Back to Jobs
      </Link>

      {jobQuery.isLoading ? (
        <JobDetailSkeleton />
      ) : jobQuery.isError ? (
        <div className="mt-8 rounded-xl border border-border bg-surface p-8 text-center">
          <p className="text-sm font-medium text-fg">Couldn&apos;t load this job.</p>
          <p className="mt-1 text-sm text-muted">
            {jobQuery.error?.message ?? "Please try again in a moment."}
          </p>
        </div>
      ) : jobQuery.data ? (
        (() => {
          const job = jobQuery.data;
          const artifacts = [
            { label: "Tailored resumes", count: job.tailoredResumes.length },
            { label: "Cover letters", count: job.coverLetters.length },
            { label: "Q&A sets", count: job.qaSets.length },
            { label: "Topic sets", count: job.topicSets.length },
          ];
          const hasArtifacts = artifacts.some((a) => a.count > 0);

          return (
            <>
              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h1 className="text-3xl font-semibold tracking-tight text-fg">
                    {job.title}
                  </h1>
                  <p className="mt-1 text-base text-muted">{job.company}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    <span>
                      Added {dayjs(job.createdAt).format("MMM D, YYYY")}
                    </span>
                    {job.url && (
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-primary transition-colors hover:text-accent"
                      >
                        View posting
                        <ExternalIcon className="size-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onDelete}
                  disabled={deleteMut.isPending}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <TrashIcon className="size-4" />
                  {deleteMut.isPending ? "Deleting..." : "Delete"}
                </button>
              </div>

              <div className="mt-8">
                <h2 className="text-sm font-semibold text-fg">Artifacts</h2>
                {hasArtifacts ? (
                  <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {artifacts.map((a) => (
                      <div
                        key={a.label}
                        className="rounded-xl border border-border bg-surface p-4"
                      >
                        <dt className="text-xs text-muted">{a.label}</dt>
                        <dd className="mt-1 text-2xl font-semibold text-fg">
                          {a.count}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-2 text-sm text-muted">
                    No artifacts generated for this job yet.
                  </p>
                )}
              </div>

              <div className="mt-8">
                <h2 className="text-sm font-semibold text-fg">
                  Job Description
                </h2>
                <div className="mt-3 max-h-96 overflow-y-auto rounded-xl border border-border bg-surface p-5">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-fg">
                    {job.jdText}
                  </p>
                </div>
              </div>
            </>
          );
        })()
      ) : null}
    </div>
  );
}

function JobDetailSkeleton() {
  return (
    <div className="mt-6 animate-pulse" aria-hidden="true">
      <div className="h-8 w-2/3 rounded bg-border" />
      <div className="mt-3 h-4 w-1/3 rounded bg-border" />
      <div className="mt-3 h-3 w-1/4 rounded bg-border" />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-20 rounded-xl border border-border bg-surface" />
        ))}
      </div>
      <div className="mt-8 h-64 rounded-xl border border-border bg-surface" />
    </div>
  );
}

function BackIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}

function ExternalIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}
