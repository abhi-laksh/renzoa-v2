"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: job, isLoading } = trpc.jobs.get.useQuery({ jobId: id });
  const deleteMutation = trpc.jobs.delete.useMutation({
    onSuccess() {
      router.push("/jobs");
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="h-40 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-sm text-[#2a1a10]/50">Job not found.</p>
        <Link href="/jobs" className="mt-3 block text-sm text-[#5a3825] underline">
          Back to jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <Link href="/jobs" className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]">
            ← Back to jobs
          </Link>
          <h1 className="mt-3 font-serif text-2xl font-semibold tracking-tight text-[#2a1a10]">
            {job.title}
          </h1>
          <p className="mt-0.5 text-sm text-[#2a1a10]/60">
            {job.company} · {dayjs(job.createdAt).format("MMM D, YYYY")}
          </p>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-xs text-[#5a3825] underline underline-offset-2"
            >
              View original posting ↗
            </a>
          )}
        </div>

        <button
          onClick={() => {
            if (confirm("Delete this job? This cannot be undone.")) {
              deleteMutation.mutate({ jobId: id });
            }
          }}
          disabled={deleteMutation.isPending}
          className="shrink-0 rounded-full border border-red-200 px-4 py-1.5 text-xs font-medium text-red-500 transition-colors hover:bg-red-50 disabled:opacity-60"
        >
          {deleteMutation.isPending ? "Deleting…" : "Delete"}
        </button>
      </div>

      <div className="mb-8 flex flex-wrap gap-3">
        <Link
          href={`/cover-letters/new?jobId=${job.id}`}
          className="rounded-full border border-[#5a3825]/30 px-5 py-2 text-sm font-medium text-[#5a3825] transition-colors hover:bg-[#5a3825]/5"
        >
          Generate cover letter
        </Link>
        <Link
          href={`/resumes`}
          className="rounded-full border border-[#5a3825]/30 px-5 py-2 text-sm font-medium text-[#5a3825] transition-colors hover:bg-[#5a3825]/5"
        >
          Tailor a resume →
        </Link>
      </div>

      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6">
        <h2 className="mb-3 text-xs font-mono uppercase tracking-widest text-[#2a1a10]/40">
          Job description
        </h2>
        <pre className="whitespace-pre-wrap font-sans text-sm text-[#2a1a10]/80 leading-relaxed">
          {job.jdText}
        </pre>
      </div>
    </div>
  );
}