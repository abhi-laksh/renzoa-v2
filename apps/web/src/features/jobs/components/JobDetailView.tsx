"use client";

import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { JOB_DELETE_CONFIRM } from "../constants";
import dayjs from "dayjs";

interface JobDetailViewProps {
  jobId: string;
}

export function JobDetailView({ jobId }: JobDetailViewProps) {
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId });

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-[--surface]" />
        <div className="h-4 w-32 animate-pulse rounded bg-[--surface]" />
        <div className="h-48 animate-pulse rounded-xl bg-[--surface]" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <p role="alert" className="text-sm text-red-700">
        {error?.message ?? "Job not found"}
      </p>
    );
  }

  function handleDelete() {
    if (!confirm(JOB_DELETE_CONFIRM)) return;
    deleteJob.mutate({ jobId });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[--fg]">{job.title}</h1>
          <p className="mt-1 text-sm text-[--muted]">
            {job.company} &middot;{" "}
            <time dateTime={new Date(job.createdAt).toISOString()}>
              Saved {dayjs(job.createdAt).format("MMM D, YYYY")}
            </time>
          </p>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-xs text-[--accent] underline underline-offset-2"
            >
              {job.url}
            </a>
          )}
        </div>
        <button
          onClick={handleDelete}
          disabled={deleteJob.isPending}
          className="shrink-0 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
        >
          {deleteJob.isPending ? "Deleting…" : "Delete job"}
        </button>
      </div>

      {deleteJob.error && (
        <p role="alert" className="text-sm text-red-700">
          {deleteJob.error.message}
        </p>
      )}

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[--muted]">
          Job Description
        </h2>
        <div className="rounded-xl border border-[--border] bg-[--surface] p-5">
          <pre className="whitespace-pre-wrap font-sans text-sm text-[--fg]">
            {job.jdText}
          </pre>
        </div>
      </section>

      {(job.tailoredResumes.length > 0 ||
        job.coverLetters.length > 0 ||
        job.qaSets.length > 0 ||
        job.topicSets.length > 0) && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[--muted]">
            Attached Artifacts
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <ArtifactSection label="Tailored Resumes" items={job.tailoredResumes} />
            <ArtifactSection label="Cover Letters" items={job.coverLetters} />
            <ArtifactSection label="Interview Q&A Sets" items={job.qaSets} />
            <ArtifactSection label="Topic Sets" items={job.topicSets} />
          </div>
        </section>
      )}
    </div>
  );
}

function ArtifactSection({
  label,
  items,
}: {
  label: string;
  items: { id: string; createdAt: number }[];
}) {
  if (items.length === 0) return null;
  return (
    <div className="rounded-xl border border-[--border] bg-[--surface] p-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[--muted]">
        {label}
      </p>
      <ul className="space-y-1">
        {items.map((a) => (
          <li key={a.id} className="text-sm text-[--fg]">
            <span className="font-mono text-xs text-[--muted]">{a.id.slice(0, 8)}…</span>
            {" · "}
            {dayjs(a.createdAt).format("MMM D, YYYY")}
          </li>
        ))}
      </ul>
    </div>
  );
}
