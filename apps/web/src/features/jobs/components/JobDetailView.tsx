"use client";

import Link from "next/link";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";
import type { GetJob } from "../../../../../api/src/features/jobs/schema";

interface Props {
  jobId: string;
}

export function JobDetailView({ jobId }: Props) {
  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-border/40" />
        <div className="h-4 w-40 animate-pulse rounded-lg bg-border/40" />
        <div className="h-64 animate-pulse rounded-xl bg-border/40" />
      </div>
    );
  }

  if (error || !job) {
    return <p className="text-sm text-red-600">Job not found or failed to load.</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-fg">{job.title}</h1>
        <p className="mt-1 text-muted">{job.company}</p>
        <p className="mt-1 text-xs text-muted/70">
          Saved {dayjs.unix(job.createdAt).format("MMM D, YYYY")}
        </p>
        {job.url && (
          <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-sm text-primary underline"
          >
            View posting ↗
          </a>
        )}
      </div>

      <div className="rounded-xl border border-border bg-surface p-5">
        <h2 className="mb-3 text-sm font-medium text-muted uppercase tracking-wider">
          Job description
        </h2>
        <pre className="whitespace-pre-wrap font-sans text-sm text-fg leading-relaxed">
          {job.jdText}
        </pre>
      </div>

      <ArtifactsSection job={job} />
    </div>
  );
}

function ArtifactsSection({ job }: { job: GetJob }) {
  const hasArtifacts =
    job.tailoredResumes.length > 0 ||
    job.coverLetters.length > 0 ||
    job.qaSets.length > 0 ||
    job.topicSets.length > 0;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-fg">Tailored artifacts</h2>

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/cover-letters/new?jobId=${job.id}`}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg transition hover:opacity-90"
        >
          + Cover letter
        </Link>
      </div>

      {!hasArtifacts ? (
        <p className="text-sm text-muted">No tailored artifacts yet. Generate one above.</p>
      ) : (
        <div className="space-y-3">
          {job.coverLetters.length > 0 && (
            <ArtifactGroup
              title="Cover letters"
              items={job.coverLetters}
              basePath="/cover-letters"
            />
          )}
          {job.tailoredResumes.length > 0 && (
            <ArtifactGroup
              title="Tailored resumes"
              items={job.tailoredResumes}
              basePath="/resumes"
            />
          )}
        </div>
      )}
    </div>
  );
}

function ArtifactGroup({
  title,
  items,
  basePath,
}: {
  title: string;
  items: Array<{ id: string; createdAt: number }>;
  basePath: string;
}) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-muted">{title}</p>
      <div className="space-y-2">
        {items.map((item) => (
          <Link
            key={item.id}
            href={`${basePath}/${item.id}`}
            className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-2.5 text-sm transition hover:border-primary/40"
          >
            <span className="text-fg">
              {title.slice(0, -1)} — {dayjs.unix(item.createdAt).format("MMM D, YYYY")}
            </span>
            <span className="text-muted">→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
