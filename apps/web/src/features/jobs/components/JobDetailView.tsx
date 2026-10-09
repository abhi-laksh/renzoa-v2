"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { formatDate } from "@/lib/utils";

interface JobDetailViewProps {
  jobId: string;
}

export function JobDetailView({ jobId }: JobDetailViewProps) {
  const router = useRouter();
  const [showJd, setShowJd] = useState(false);
  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId });
  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      router.push("/jobs");
    },
  });

  if (isLoading) {
    return <div className="h-40 animate-pulse rounded-xl bg-[#2a1a10]/5" />;
  }

  if (error || !job) {
    return <p className="text-sm text-red-500">Job not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#2a1a10]/10 bg-white px-6 py-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-[#2a1a10]">{job.title}</h1>
            <p className="mt-0.5 text-sm text-[#2a1a10]/65">{job.company}</p>
            {job.url && (
              <a
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-xs text-[#c89a6a] underline underline-offset-2 hover:text-[#5a3825]"
              >
                View original posting ↗
              </a>
            )}
          </div>
          <span className="shrink-0 text-xs text-[#2a1a10]/40">
            Added {formatDate(new Date(job.createdAt).toISOString())}
          </span>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={() => setShowJd((v) => !v)}
            className="text-sm font-medium text-[#c89a6a] hover:text-[#5a3825]"
          >
            {showJd ? "▲ Hide description" : "▼ Show job description"}
          </button>
          {showJd && (
            <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-[#faf8f5] p-4 text-xs text-[#2a1a10]/80 leading-relaxed overflow-auto max-h-80">
              {job.jdText}
            </pre>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => {
            if (confirm("Delete this job? This cannot be undone.")) {
              deleteJob.mutate({ jobId });
            }
          }}
          disabled={deleteJob.isPending}
          className="rounded-full border border-red-200 px-4 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 disabled:opacity-50"
        >
          {deleteJob.isPending ? "Deleting…" : "Delete job"}
        </button>
      </div>
    </div>
  );
}
