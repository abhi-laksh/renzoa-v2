"use client";

import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";
import type { GetJob } from "../../../../../api/src/features/jobs/schema";

interface JobDetailViewProps {
  job: GetJob;
}

export function JobDetailView({ job }: JobDetailViewProps) {
  const router = useRouter();
  const utils = trpc.useUtils();

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  const handleDelete = () => {
    if (!confirm("Delete this job? This cannot be undone.")) return;
    deleteJob.mutate({ jobId: job.id });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-fg">{job.title}</h1>
          <p className="mt-1 text-base text-muted">{job.company}</p>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-sm text-accent underline-offset-2 hover:underline"
            >
              {job.url}
            </a>
          )}
          <p className="mt-2 text-xs text-muted/70">
            Saved {dayjs.unix(job.createdAt).format("MMM D, YYYY")}
          </p>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleteJob.isPending}
          className="shrink-0 rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-50"
        >
          {deleteJob.isPending ? "Deleting…" : "Delete"}
        </button>
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
          Job Description
        </h2>
        <div className="whitespace-pre-wrap rounded-lg border border-border bg-surface p-4 text-sm text-fg leading-relaxed">
          {job.jdText}
        </div>
      </section>

      <ArtifactsSection job={job} />
    </div>
  );
}

function ArtifactsSection({ job }: { job: GetJob }) {
  const hasAny =
    job.tailoredResumes.length > 0 ||
    job.coverLetters.length > 0 ||
    job.qaSets.length > 0 ||
    job.topicSets.length > 0;

  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
        Tailored Artifacts
      </h2>
      {!hasAny ? (
        <p className="text-sm text-muted">
          No tailored artifacts yet. Use your resumes to tailor against this job.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <ArtifactGroup label="Tailored Resumes" items={job.tailoredResumes} />
          <ArtifactGroup label="Cover Letters" items={job.coverLetters} />
          <ArtifactGroup label="Q&A Sets" items={job.qaSets} />
          <ArtifactGroup label="Topic Sets" items={job.topicSets} />
        </div>
      )}
    </section>
  );
}

function ArtifactGroup({
  label,
  items,
}: {
  label: string;
  items: Array<{ id: string; createdAt: number }>;
}) {
  if (!items.length) return null;
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id} className="text-sm text-fg">
            {dayjs.unix(item.createdAt).format("MMM D, YYYY [at] h:mm A")}
          </li>
        ))}
      </ul>
    </div>
  );
}
