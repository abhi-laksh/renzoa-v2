"use client";

import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

interface JobDetailViewProps {
  jobId: string;
}

const ARTIFACT_SECTIONS = [
  { key: "tailoredResumes", label: "Tailored resumes" },
  { key: "coverLetters", label: "Cover letters" },
  { key: "qaSets", label: "Q&A sets" },
  { key: "topicSets", label: "Topic sets" },
] as const;

export function JobDetailView({ jobId }: JobDetailViewProps) {
  const router = useRouter();
  const utils = trpc.useUtils();
  const jobQuery = trpc.jobs.get.useQuery({ jobId });

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess: async () => {
      await utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  if (jobQuery.isLoading) {
    return <p className="text-sm text-neutral-500">Loading job…</p>;
  }

  if (jobQuery.isError || !jobQuery.data) {
    return (
      <p role="alert" className="text-sm text-red-700">
        Failed to load job{jobQuery.error ? `: ${jobQuery.error.message}` : ""}
      </p>
    );
  }

  const job = jobQuery.data;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900">{job.title}</h1>
        <p className="text-sm text-neutral-600">{job.company}</p>
        {job.url && (
          <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block text-sm text-neutral-500 underline"
          >
            Original posting
          </a>
        )}
      </div>

      <div>
        <h2 className="text-sm font-medium text-neutral-900">Description</h2>
        <pre className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap rounded-md border border-neutral-200 p-3 text-sm text-neutral-700">
          {job.jdText}
        </pre>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {ARTIFACT_SECTIONS.map(({ key, label }) => {
          const artifacts = job[key];
          return (
            <div key={key} className="rounded-md border border-neutral-200 p-3">
              <h3 className="text-sm font-medium text-neutral-900">{label}</h3>
              {artifacts.length === 0 ? (
                <p className="mt-1 text-xs text-neutral-400">None yet</p>
              ) : (
                <ul className="mt-1 flex flex-col gap-1">
                  {artifacts.map((artifact) => (
                    <li key={artifact.id} className="text-xs text-neutral-600">
                      {new Date(artifact.createdAt).toLocaleString()}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => deleteJob.mutate({ jobId })}
        disabled={deleteJob.isPending}
        className="inline-flex w-fit items-center rounded-full border border-red-300 px-5 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-60"
      >
        {deleteJob.isPending ? "Deleting…" : "Delete job"}
      </button>
      {deleteJob.isError && (
        <p role="alert" className="text-sm text-red-700">
          {deleteJob.error.message}
        </p>
      )}
    </div>
  );
}
