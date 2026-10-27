"use client";

import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { formatDate } from "@/lib/utils";

interface JobDetailViewProps {
  jobId: string;
}

export function JobDetailView({ jobId }: JobDetailViewProps) {
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data: job, isPending, isError } = trpc.jobs.get.useQuery({ jobId });

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  if (isPending) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[var(--border)]" />
        <div className="h-4 w-32 animate-pulse rounded bg-[var(--border)]" />
        <div className="h-64 animate-pulse rounded-xl bg-[var(--border)]" />
      </div>
    );
  }

  if (isError || !job) {
    return <p className="text-sm text-red-600">Job not found.</p>;
  }

  function handleDelete() {
    if (!confirm(`Delete "${job!.title}" at ${job!.company}? This cannot be undone.`)) return;
    deleteJob.mutate({ jobId });
  }

  return (
    <div className="space-y-8">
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
                  className="underline hover:text-[var(--fg)]"
                >
                  {job.url}
                </a>
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">Saved {formatDate(new Date(job.createdAt))}</p>
        </div>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteJob.isPending}
          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-600 transition hover:bg-red-50 disabled:opacity-60"
        >
          {deleteJob.isPending ? "Deleting…" : "Delete"}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ArtifactSection title="Tailored Resumes" count={job.tailoredResumes.length} />
        <ArtifactSection title="Cover Letters" count={job.coverLetters.length} />
        <ArtifactSection title="Q&A Sets" count={job.qaSets.length} />
        <ArtifactSection title="Topic Sets" count={job.topicSets.length} />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-medium text-[var(--fg)]">Job Description</h2>
        <pre className="max-h-[500px] overflow-y-auto whitespace-pre-wrap rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-sm leading-relaxed text-[var(--fg)]">
          {job.jdText}
        </pre>
      </div>
    </div>
  );
}

function ArtifactSection({ title, count }: { title: string; count: number }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">{title}</p>
      <p className="mt-1 text-2xl font-semibold text-[var(--fg)]">{count}</p>
    </div>
  );
}
