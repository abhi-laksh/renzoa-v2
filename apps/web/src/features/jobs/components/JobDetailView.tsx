"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { cn } from "@/lib/utils";

interface JobDetailViewProps {
  jobId: string;
}

export function JobDetailView({ jobId }: JobDetailViewProps) {
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId });

  const deleteMut = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  function handleDelete() {
    if (!confirm("Delete this job? This cannot be undone.")) return;
    deleteMut.mutate({ jobId });
  }

  if (isLoading) {
    return <div className="h-48 animate-pulse rounded-lg bg-[var(--border)]" />;
  }

  if (error || !job) {
    return (
      <p className="text-sm text-red-600">
        {error?.message ?? "Job not found."}
      </p>
    );
  }

  const hasArtifacts =
    job.tailoredResumes.length > 0 ||
    job.coverLetters.length > 0 ||
    job.qaSets.length > 0 ||
    job.topicSets.length > 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--fg)]">{job.title}</h1>
          <p className="mt-1 text-base text-[var(--muted)]">{job.company}</p>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-sm text-[var(--accent)] hover:underline"
            >
              {job.url}
            </a>
          )}
        </div>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteMut.isPending}
          className={cn(
            "rounded-full border border-red-200 px-3 py-1.5 text-sm text-red-600 transition",
            deleteMut.isPending
              ? "cursor-not-allowed opacity-50"
              : "hover:bg-red-50",
          )}
        >
          {deleteMut.isPending ? "Deleting…" : "Delete"}
        </button>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          href={`/resumes`}
          className="rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-fg)] transition hover:opacity-90"
        >
          Tailor a resume →
        </Link>
        <Link
          href={`/cover-letters/new?jobId=${job.id}`}
          className="rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--fg)] transition hover:bg-[var(--border)]"
        >
          Generate cover letter
        </Link>
      </div>

      {/* Attached artifacts */}
      {hasArtifacts && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
            Attached artifacts
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {job.tailoredResumes.map((r) => (
              <Link
                key={r.id}
                href={`/resumes/${r.id}`}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm hover:shadow-sm transition"
              >
                <span className="font-medium">Tailored resume</span>
              </Link>
            ))}
            {job.coverLetters.map((cl) => (
              <Link
                key={cl.id}
                href={`/cover-letters/${cl.id}`}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm hover:shadow-sm transition"
              >
                <span className="font-medium">Cover letter</span>
              </Link>
            ))}
            {job.qaSets.map((qa) => (
              <Link
                key={qa.id}
                href={`/resumes/${qa.id}`}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm hover:shadow-sm transition"
              >
                <span className="font-medium">Interview Q&amp;A set</span>
              </Link>
            ))}
            {job.topicSets.map((ts) => (
              <Link
                key={ts.id}
                href={`/resumes/${ts.id}`}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm hover:shadow-sm transition"
              >
                <span className="font-medium">Concept topics</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* JD text */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
          Job description
        </h2>
        <pre className="whitespace-pre-wrap rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-sm leading-relaxed text-[var(--fg)]">
          {job.jdText}
        </pre>
      </section>
    </div>
  );
}
