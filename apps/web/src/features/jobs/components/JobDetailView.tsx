"use client";

import { trpc } from "@/lib/trpc/client";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface JobDetailViewProps {
  jobId: string;
}

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function JobDetailView({ jobId }: JobDetailViewProps) {
  const router = useRouter();
  const { data: job, isPending, error } = trpc.jobs.get.useQuery({ jobId });
  const deleteMutation = trpc.jobs.delete.useMutation({
    onSuccess() {
      router.push("/jobs");
      router.refresh();
    },
  });

  if (isPending) {
    return <div className="h-40 animate-pulse rounded-xl bg-neutral-100" />;
  }

  if (error || !job) {
    return <p className="text-sm text-red-600">Job not found.</p>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">{job.title}</h1>
          <p className="mt-1 text-neutral-500">{job.company}</p>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block truncate text-sm text-neutral-400 hover:text-neutral-700 transition-colors"
            >
              {job.url}
            </a>
          )}
          <p className="mt-1 text-xs text-neutral-400">Saved {formatDate(job.createdAt)}</p>
        </div>
        <button
          onClick={() => {
            if (confirm("Delete this job? This cannot be undone.")) {
              deleteMutation.mutate({ jobId });
            }
          }}
          disabled={deleteMutation.isPending}
          className="shrink-0 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
        >
          {deleteMutation.isPending ? "Deleting…" : "Delete"}
        </button>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-medium text-neutral-500 uppercase tracking-wide">
          Job description
        </h2>
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-5">
          <pre className="whitespace-pre-wrap text-sm text-neutral-700 font-sans">{job.jdText}</pre>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <ArtifactSection
          label="Tailored resumes"
          items={job.tailoredResumes}
          linkPrefix="/tailored-resumes"
        />
        <ArtifactSection
          label="Cover letters"
          items={job.coverLetters}
          linkPrefix="/cover-letters"
        />
        <ArtifactSection
          label="Q&A sets"
          items={job.qaSets}
          linkPrefix="/interview-qa"
        />
        <ArtifactSection
          label="Topic sets"
          items={job.topicSets}
          linkPrefix="/concepts"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/tailor?jobId=${jobId}`}
          className="rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-700 transition-colors"
        >
          Tailor resume
        </Link>
        <Link
          href={`/cover-letter?jobId=${jobId}`}
          className="rounded-lg border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
        >
          Write cover letter
        </Link>
        <Link
          href={`/interview-qa?jobId=${jobId}`}
          className="rounded-lg border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
        >
          Generate Q&amp;A
        </Link>
      </div>
    </div>
  );
}

function ArtifactSection({
  label,
  items,
  linkPrefix,
}: {
  label: string;
  items: { id: string; createdAt: number }[];
  linkPrefix: string;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 p-4">
      <p className="text-xs font-medium text-neutral-400 uppercase tracking-wide mb-2">{label}</p>
      {items.length === 0 ? (
        <p className="text-sm text-neutral-400">—</p>
      ) : (
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={`${linkPrefix}/${item.id}`}
                className="text-sm text-neutral-700 hover:text-neutral-900 transition-colors"
              >
                {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
