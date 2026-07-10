"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

interface Props {
  jobId: string;
}

export function JobDetailView({ jobId }: Props) {
  const router = useRouter();
  const utils = trpc.useUtils();
  const { data: job, isPending, error } = trpc.jobs.get.useQuery({ jobId });

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  if (isPending) {
    return <div className="h-48 animate-pulse rounded-2xl bg-[#2a1a10]/5" />;
  }

  if (error || !job) {
    return (
      <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
        {error?.message ?? "Job not found"}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-[#2a1a10]">{job.title}</h2>
            <p className="mt-0.5 text-sm text-[#2a1a10]/60">{job.company}</p>
            {job.url && (
              <a
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 text-xs text-[#5a3825] underline underline-offset-2"
              >
                View posting ↗
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              if (confirm("Delete this job?")) {
                deleteJob.mutate({ jobId });
              }
            }}
            disabled={deleteJob.isPending}
            className="shrink-0 rounded-full border border-red-200 px-3 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6">
        <h3 className="mb-3 text-sm font-semibold text-[#2a1a10]">Job description</h3>
        <pre className="whitespace-pre-wrap text-sm leading-relaxed text-[#2a1a10]/80 font-sans">
          {job.jdText}
        </pre>
      </div>

      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6">
        <h3 className="mb-3 text-sm font-semibold text-[#2a1a10]">Actions</h3>
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/resumes`}
            className="rounded-full border border-[#2a1a10]/15 px-4 py-2 text-sm text-[#2a1a10]/70 hover:border-[#5a3825]/30 hover:text-[#2a1a10]"
          >
            Tailor a resume
          </Link>
        </div>
      </div>
    </div>
  );
}
