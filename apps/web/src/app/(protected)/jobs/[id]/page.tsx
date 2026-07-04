"use client";

import Link from "next/link";
import { use } from "react";
import { trpc } from "@/lib/trpc/client";
import { useRouter } from "next/navigation";
import { TINT } from "@/components/site/theme";

interface Props {
  params: Promise<{ id: string }>;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function JobDetailPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data: job, isPending, isError } = trpc.jobs.get.useQuery({ jobId: id });

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  if (isPending) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-[#2a1a10]/8" />
          <div className="h-4 w-32 animate-pulse rounded-lg bg-[#2a1a10]/8" />
          <div className="mt-6 h-64 animate-pulse rounded-2xl bg-[#2a1a10]/8" />
        </div>
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          Job not found.{" "}
          <Link href="/jobs" className="underline underline-offset-2">
            Back to jobs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/jobs"
            className="font-mono text-[11px] uppercase tracking-widest text-[#2a1a10]/45 transition hover:text-[#2a1a10]/70"
          >
            ← Jobs
          </Link>
          <h1 className="mt-2 font-serif text-2xl tracking-tight text-[#2a1a10]">{job.title}</h1>
          <p className="mt-0.5 text-sm text-[#2a1a10]/65">{job.company}</p>
          <p className="mt-1 font-mono text-[11px] text-[#2a1a10]/45">Added {formatDate(job.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-[#d9c9ad] px-4 py-2 text-sm text-[#2a1a10]/70 transition hover:border-[#5a3825]/40 hover:text-[#2a1a10]"
            >
              View posting ↗
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              if (confirm("Delete this job?")) {
                deleteJob.mutate({ jobId: id });
              }
            }}
            disabled={deleteJob.isPending}
            className="rounded-full border border-red-200 px-4 py-2 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-60"
          >
            {deleteJob.isPending ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>

      {/* Artifacts summary */}
      {(job.tailoredResumes.length > 0 || job.coverLetters.length > 0 || job.qaSets.length > 0 || job.topicSets.length > 0) && (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Tailored resumes", count: job.tailoredResumes.length },
            { label: "Cover letters", count: job.coverLetters.length },
            { label: "Q&A sets", count: job.qaSets.length },
            { label: "Topic sets", count: job.topicSets.length },
          ].map((a) => (
            <div
              key={a.label}
              className="rounded-xl border border-[#d9c9ad] bg-[#fbf6ea] p-4 text-center"
            >
              <p className="font-serif text-2xl italic" style={{ color: TINT }}>{a.count}</p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#2a1a10]/55">{a.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* JD */}
      <div className="mt-8">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#2a1a10]/55">Job Description</h2>
        <div className="mt-3 rounded-2xl border border-[#d9c9ad] bg-[#fbf6ea] p-6">
          <pre className="whitespace-pre-wrap text-sm leading-relaxed text-[#2a1a10]/80 font-sans">
            {job.jdText}
          </pre>
        </div>
      </div>
    </div>
  );
}
