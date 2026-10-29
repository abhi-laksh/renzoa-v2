"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";

interface Props {
  jobId: string;
}

export function JobDetailView({ jobId }: Props) {
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId });

  const deleteMut = trpc.jobs.delete.useMutation({
    onSuccess() {
      router.push("/jobs");
    },
  });

  if (isLoading) {
    return <div className="h-40 animate-pulse rounded-xl bg-[var(--border)]/30" />;
  }

  if (error || !job) {
    return <p className="text-sm text-red-600">Job not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-[var(--fg)]">{job.title}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{job.company}</p>
            {job.url && (
              <a
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 block text-xs text-[var(--accent)] hover:underline"
              >
                {job.url}
              </a>
            )}
            <p className="mt-2 text-xs text-[var(--muted)]">
              Saved {dayjs(job.createdAt).format("MMM D, YYYY")}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 transition"
              >
                Delete
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => deleteMut.mutate({ jobId })}
                  disabled={deleteMut.isPending}
                  className="rounded-lg bg-red-600 px-3 py-1.5 text-xs text-white hover:bg-red-700 transition disabled:opacity-50"
                >
                  {deleteMut.isPending ? "Deleting…" : "Confirm delete"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--fg)] hover:bg-[var(--border)]/40 transition"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>

        <details className="mt-4">
          <summary className="cursor-pointer text-sm font-medium text-[var(--fg)] hover:text-[var(--primary)]">
            Job description
          </summary>
          <pre className="mt-2 whitespace-pre-wrap font-mono text-xs text-[var(--muted)] max-h-80 overflow-y-auto rounded-lg bg-[var(--bg)] p-3 border border-[var(--border)]">
            {job.jdText}
          </pre>
        </details>
      </div>

      <ArtifactsSection
        label="Tailored Resumes"
        items={job.tailoredResumes}
        basePath="/resumes"
      />
      <ArtifactsSection
        label="Cover Letters"
        items={job.coverLetters}
        basePath="/cover-letters"
      />
      <ArtifactsSection
        label="Interview Q&A Sets"
        items={job.qaSets}
        basePath="/interview-qa"
      />
      <ArtifactsSection
        label="Topic Sets"
        items={job.topicSets}
        basePath="/concepts"
      />
    </div>
  );
}

interface ArtifactsSectionProps {
  label: string;
  items: { id: string; createdAt: number }[];
  basePath: string;
}

function ArtifactsSection({ label, items, basePath }: ArtifactsSectionProps) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-[var(--fg)]">{label}</h3>
      <div className="space-y-1.5">
        {items.map((item) => (
          <Link
            key={item.id}
            href={`${basePath}/${item.id}`}
            className={cn(
              "flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2",
              "text-sm text-[var(--fg)] hover:bg-[var(--border)]/30 transition",
            )}
          >
            <span className="font-mono text-xs text-[var(--muted)]">{item.id.slice(0, 8)}…</span>
            <time className="text-xs text-[var(--muted)]">
              {dayjs(item.createdAt).format("MMM D, YYYY")}
            </time>
          </Link>
        ))}
      </div>
    </div>
  );
}
