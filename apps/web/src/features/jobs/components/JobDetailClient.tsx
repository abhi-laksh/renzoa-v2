"use client";

import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT, HEAD } from "@/components/site/theme";
import dayjs from "dayjs";

interface Props {
  jobId: string;
}

export function JobDetailClient({ jobId }: Props) {
  const router = useRouter();
  const utils = trpc.useUtils();
  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId });

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-white/55" />
        <div className="h-48 animate-pulse rounded-2xl bg-white/55" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error?.message ?? "Job not found."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#2a1a10]/10 bg-white/55 p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className={`${HEAD} text-2xl`}>{job.title}</h2>
            {job.company && (
              <div className="mt-1 inline-flex items-center gap-1.5">
                <span
                  className="rounded-md bg-[#5a3825]/10 px-2 py-0.5 text-xs font-medium"
                  style={{ color: TINT }}
                >
                  {job.company}
                </span>
              </div>
            )}
            {job.url && (
              <a
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 block text-xs text-[#2a1a10]/50 hover:underline"
              >
                {job.url}
              </a>
            )}
            <p className="mt-2 font-mono text-xs text-[#2a1a10]/40">
              Saved {dayjs(job.createdAt).format("MMM D, YYYY")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (confirm("Delete this job?")) {
                deleteJob.mutate({ jobId });
              }
            }}
            disabled={deleteJob.isPending}
            className="shrink-0 rounded-full border border-red-200 px-3 py-1.5 text-xs text-red-600 transition hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-[#2a1a10]/10 bg-white/55 p-7">
        <h3 className="mb-3 font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50">
          Job description
        </h3>
        <pre className="whitespace-pre-wrap text-sm leading-relaxed text-[#2a1a10]/80">
          {job.jdText}
        </pre>
      </div>

      {(job.tailoredResumes.length > 0 ||
        job.coverLetters.length > 0 ||
        job.qaSets.length > 0) && (
        <div className="rounded-3xl border border-[#2a1a10]/10 bg-white/55 p-7">
          <h3 className="mb-4 font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50">
            Tailored artifacts
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            {job.tailoredResumes.length > 0 && (
              <div className="rounded-xl border border-[#2a1a10]/10 bg-[#fbf6ea] p-4">
                <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: TINT }}>
                  Resumes
                </div>
                <div className={`${HEAD} mt-1 text-2xl`}>{job.tailoredResumes.length}</div>
              </div>
            )}
            {job.coverLetters.length > 0 && (
              <div className="rounded-xl border border-[#2a1a10]/10 bg-[#fbf6ea] p-4">
                <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: TINT }}>
                  Cover letters
                </div>
                <div className={`${HEAD} mt-1 text-2xl`}>{job.coverLetters.length}</div>
              </div>
            )}
            {job.qaSets.length > 0 && (
              <div className="rounded-xl border border-[#2a1a10]/10 bg-[#fbf6ea] p-4">
                <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: TINT }}>
                  Q&A sets
                </div>
                <div className={`${HEAD} mt-1 text-2xl`}>{job.qaSets.length}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
