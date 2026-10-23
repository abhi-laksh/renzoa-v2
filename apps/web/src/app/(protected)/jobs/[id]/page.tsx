"use client";

export const dynamic = "force-dynamic";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { formatDate } from "@/lib/utils";

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: job, isLoading, isError } = trpc.jobs.get.useQuery({ jobId: id });
  const utils = trpc.useUtils();

  const deleteMut = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.replace("/jobs");
    },
  });

  if (isLoading) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="space-y-3">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-neutral-100" />
          <div className="h-4 w-40 animate-pulse rounded bg-neutral-100" />
        </div>
      </main>
    );
  }

  if (isError || !job) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <p className="text-sm text-red-600">Job not found.</p>
        <Link href="/jobs" className="mt-4 inline-block text-sm text-neutral-500 hover:text-neutral-800">
          ← Back to jobs
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/jobs" className="text-sm text-neutral-500 hover:text-neutral-800 transition">
          ← Jobs
        </Link>
        <span className="text-neutral-300">/</span>
        <span className="text-sm font-medium text-neutral-900">{job.title}</span>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">{job.title}</h1>
          <p className="mt-1 text-base text-neutral-500">{job.company}</p>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-sm text-blue-600 hover:underline"
            >
              {job.url}
            </a>
          )}
          <p className="mt-2 text-xs text-neutral-400">Added {formatDate(new Date(job.createdAt))}</p>
        </div>

        {confirmDelete ? (
          <div className="flex gap-2">
            <button
              onClick={() => deleteMut.mutate({ jobId: id })}
              disabled={deleteMut.isPending}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 transition"
            >
              {deleteMut.isPending ? "Deleting…" : "Confirm delete"}
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm text-neutral-700 hover:bg-neutral-50 transition"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm text-neutral-700 hover:bg-neutral-50 transition"
          >
            Delete
          </button>
        )}
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4">
        <StatCard label="Tailored resumes" value={job.tailoredResumes.length} />
        <StatCard label="Cover letters" value={job.coverLetters.length} />
        <StatCard label="Q&A sets" value={job.qaSets.length} />
      </div>

      <div className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500">
          Job description
        </h2>
        <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-neutral-200 bg-neutral-50 p-5 text-sm text-neutral-700 font-sans leading-relaxed">
          {job.jdText}
        </pre>
      </div>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 text-center">
      <p className="text-2xl font-semibold text-neutral-900">{value}</p>
      <p className="mt-1 text-xs text-neutral-500">{label}</p>
    </div>
  );
}
