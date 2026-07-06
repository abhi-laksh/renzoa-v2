"use client";

import dayjs from "dayjs";
import type { GetJob } from "../../../../../api/src/features/jobs/schema";

interface JobDetailViewProps {
  job: GetJob;
  onDelete?: () => void;
  isDeleting?: boolean;
}

export function JobDetailView({ job, onDelete, isDeleting }: JobDetailViewProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#2a1a10]">{job.title}</h1>
          <p className="mt-1 text-[#7a6553]">{job.company}</p>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block truncate text-sm text-[#c89a6a] hover:underline"
            >
              {job.url}
            </a>
          )}
          <p className="mt-2 text-xs text-[#7a6553]/70">
            Saved {dayjs(job.createdAt).format("MMMM D, YYYY")}
          </p>
        </div>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            disabled={isDeleting}
            className="shrink-0 rounded-full border border-red-200 px-3 py-1.5 text-xs text-red-600 transition hover:bg-red-50 disabled:opacity-50"
          >
            {isDeleting ? "Deleting…" : "Delete job"}
          </button>
        )}
      </div>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#7a6553]">
          Job Description
        </h2>
        <div className="rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-5">
          <pre className="whitespace-pre-wrap font-sans text-sm text-[#2a1a10]">{job.jdText}</pre>
        </div>
      </section>

      {(job.tailoredResumes.length > 0 ||
        job.coverLetters.length > 0 ||
        job.qaSets.length > 0 ||
        job.topicSets.length > 0) && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#7a6553]">
            Tailored artifacts
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <ArtifactList label="Tailored resumes" items={job.tailoredResumes} />
            <ArtifactList label="Cover letters" items={job.coverLetters} />
            <ArtifactList label="Q&A sets" items={job.qaSets} />
            <ArtifactList label="Topic sets" items={job.topicSets} />
          </div>
        </section>
      )}
    </div>
  );
}

function ArtifactList({
  label,
  items,
}: {
  label: string;
  items: Array<{ id: string; createdAt: number }>;
}) {
  if (items.length === 0) return null;
  return (
    <div className="rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#7a6553]">{label}</p>
      <ul className="flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between text-sm text-[#2a1a10]">
            <span className="font-mono text-xs">{item.id.slice(0, 12)}…</span>
            <span className="text-xs text-[#7a6553]/70">{dayjs(item.createdAt).format("MMM D")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
