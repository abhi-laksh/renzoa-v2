"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

interface JobDetailViewProps {
  jobId: string;
}

export function JobDetailView({ jobId }: JobDetailViewProps) {
  const router = useRouter();
  const utils = trpc.useUtils();
  const { data: job, isLoading, isError } = trpc.jobs.get.useQuery({ jobId });

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-1/2 animate-pulse rounded bg-neutral-100 dark:bg-neutral-800" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-neutral-100 dark:bg-neutral-800" />
        <div className="h-40 animate-pulse rounded bg-neutral-100 dark:bg-neutral-800" />
      </div>
    );
  }

  if (isError || !job) {
    return <p className="text-sm text-red-600">Job not found.</p>;
  }

  const createdAt = new Date(job.createdAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{job.title}</h1>
          <p className="mt-1 text-neutral-500">{job.company}</p>
          <div className="mt-2 flex items-center gap-3 text-xs text-neutral-400">
            <span>Saved {createdAt}</span>
            {job.url && (
              <a
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline hover:text-neutral-600"
              >
                View posting ↗
              </a>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (confirm("Delete this job?")) deleteJob.mutate({ jobId });
          }}
          disabled={deleteJob.isPending}
          className="shrink-0 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-60"
        >
          Delete
        </button>
      </div>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-neutral-400">
          Job description
        </h2>
        <pre className="whitespace-pre-wrap rounded-xl bg-neutral-50 p-5 text-sm leading-relaxed dark:bg-neutral-900">
          {job.jdText}
        </pre>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-400">
          Tailored artifacts
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <ArtifactGroup label="Tailored resumes" items={job.tailoredResumes} basePath="/resumes" />
          <ArtifactGroup label="Cover letters" items={job.coverLetters} basePath="/cover-letters" />
          <ArtifactGroup label="Q&A sets" items={job.qaSets} basePath="/interview-qa" />
          <ArtifactGroup label="Topic sets" items={job.topicSets} basePath="/concepts" />
        </div>
        {job.tailoredResumes.length === 0 &&
          job.coverLetters.length === 0 &&
          job.qaSets.length === 0 &&
          job.topicSets.length === 0 && (
            <p className="text-sm text-neutral-500">
              No tailored artifacts yet. Use Tailor to generate them.
            </p>
          )}
      </section>
    </div>
  );
}

function ArtifactGroup({
  label,
  items,
  basePath,
}: {
  label: string;
  items: { id: string; createdAt: number }[];
  basePath: string;
}) {
  if (items.length === 0) return null;
  return (
    <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-400">
        {label}
      </p>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={`${basePath}/${item.id}`}
              className="block text-sm hover:underline"
            >
              {new Date(item.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
