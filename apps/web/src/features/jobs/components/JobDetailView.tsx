"use client";

import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import type { JobDetail } from "../types";

interface JobDetailViewProps {
  job: JobDetail;
}

function ArtifactList({
  label,
  items,
}: {
  label: string;
  items: { id: string; createdAt: number }[];
}) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">{label}</p>
      <ul className="mt-2 space-y-1">
        {items.map((a) => (
          <li key={a.id} className="text-sm text-neutral-700">
            {a.id}{" "}
            <span className="text-neutral-400">
              · {new Date(a.createdAt).toLocaleDateString()}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function JobDetailView({ job }: JobDetailViewProps) {
  const router = useRouter();
  const utils = trpc.useUtils();

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.replace("/jobs");
    },
  });

  function handleDelete() {
    if (!confirm("Delete this job? All attached artifacts will be unlinked.")) return;
    deleteJob.mutate({ jobId: job.id });
  }

  const createdAt = new Date(job.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const hasArtifacts =
    job.tailoredResumes.length > 0 ||
    job.coverLetters.length > 0 ||
    job.qaSets.length > 0 ||
    job.topicSets.length > 0;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">{job.title}</h1>
          <p className="mt-1 text-neutral-500">{job.company}</p>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block truncate text-sm text-[#5a3825] hover:underline"
            >
              {job.url}
            </a>
          )}
          <p className="mt-2 text-xs text-neutral-400">Saved {createdAt}</p>
        </div>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteJob.isPending}
          className="shrink-0 rounded-full border border-red-200 px-4 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
        >
          {deleteJob.isPending ? "Deleting…" : "Delete"}
        </button>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Job description
        </p>
        <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-neutral-100 bg-neutral-50 p-5 text-sm leading-relaxed text-neutral-700">
          {job.jdText}
        </pre>
      </div>

      {hasArtifacts && (
        <div className="space-y-5 rounded-2xl border border-neutral-100 bg-neutral-50 p-5">
          <p className="text-sm font-semibold text-neutral-700">Attached artifacts</p>
          <ArtifactList label="Tailored resumes" items={job.tailoredResumes} />
          <ArtifactList label="Cover letters" items={job.coverLetters} />
          <ArtifactList label="Q&A sets" items={job.qaSets} />
          <ArtifactList label="Topic sets" items={job.topicSets} />
        </div>
      )}
    </div>
  );
}
