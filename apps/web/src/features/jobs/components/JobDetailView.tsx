"use client";

import Link from "next/link";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";
import { useRouter } from "next/navigation";

interface JobDetailViewProps {
  jobId: string;
}

export function JobDetailView({ jobId }: JobDetailViewProps) {
  const router = useRouter();
  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId });
  const deleteMut = trpc.jobs.delete.useMutation({
    onSuccess: () => router.push("/jobs"),
  });

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-xl bg-neutral-100" />;
  }

  if (error || !job) {
    return <p className="text-sm text-red-500">Job not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">{job.title}</h1>
          <p className="mt-1 text-neutral-500">{job.company}</p>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-sm text-amber-600 hover:underline"
            >
              View posting ↗
            </a>
          )}
          <p className="mt-2 text-xs text-neutral-400">
            Saved {dayjs.unix(job.createdAt).format("MMM D, YYYY")}
          </p>
        </div>
        <button
          onClick={() => {
            if (confirm("Delete this job? This cannot be undone.")) {
              deleteMut.mutate({ jobId: job.id });
            }
          }}
          disabled={deleteMut.isPending}
          className="rounded-md px-3 py-1.5 text-sm text-red-500 hover:bg-red-50 disabled:opacity-40"
        >
          Delete
        </button>
      </div>

      <div>
        <h2 className="mb-2 text-sm font-semibold text-neutral-600 uppercase tracking-wide">
          Job Description
        </h2>
        <pre className="whitespace-pre-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-700 font-sans">
          {job.jdText}
        </pre>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {job.tailoredResumes.length > 0 && (
          <div className="rounded-xl border border-neutral-200 bg-white p-4">
            <h3 className="text-sm font-semibold text-neutral-700">Tailored Resumes</h3>
            <ul className="mt-2 space-y-1">
              {job.tailoredResumes.map((r) => (
                <li key={r.id} className="text-sm text-amber-700">
                  {dayjs.unix(r.createdAt).format("MMM D")}
                </li>
              ))}
            </ul>
          </div>
        )}
        {job.coverLetters.length > 0 && (
          <div className="rounded-xl border border-neutral-200 bg-white p-4">
            <h3 className="text-sm font-semibold text-neutral-700">Cover Letters</h3>
            <ul className="mt-2 space-y-1">
              {job.coverLetters.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/cover-letters/${c.id}`}
                    className="text-sm text-amber-700 hover:underline"
                  >
                    {dayjs.unix(c.createdAt).format("MMM D")}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <Link
          href={`/cover-letters/new?jobId=${job.id}`}
          className="rounded-lg border border-amber-600 px-4 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50"
        >
          Generate cover letter
        </Link>
      </div>
    </div>
  );
}
