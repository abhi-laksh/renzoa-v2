"use client";

import Link from "next/link";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { trpc } from "@/lib/trpc/client";
import { useRouter } from "next/navigation";
import { TINT } from "@/components/site/theme";

dayjs.extend(relativeTime);

interface JobDetailViewProps {
  jobId: string;
}

export function JobDetailView({ jobId }: JobDetailViewProps) {
  const router = useRouter();
  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId });
  const utils = trpc.useUtils();

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-[#2a1a10]/50">
        Loading…
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
        {error?.message ?? "Job not found"}
      </div>
    );
  }

  const totalArtifacts =
    job.tailoredResumes.length +
    job.coverLetters.length +
    job.qaSets.length +
    job.topicSets.length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#2a1a10]">{job.title}</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/60">{job.company}</p>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-xs text-[#5a3825] underline underline-offset-2 hover:no-underline truncate max-w-sm"
            >
              {job.url}
            </a>
          )}
          <p className="mt-2 text-xs text-[#2a1a10]/40">
            Saved {dayjs(job.createdAt).fromNow()}
          </p>
        </div>
        <button
          onClick={() => {
            if (confirm("Delete this job? This cannot be undone.")) {
              deleteJob.mutate({ jobId });
            }
          }}
          disabled={deleteJob.isPending}
          className="rounded-full border border-red-200 px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition disabled:opacity-60"
        >
          {deleteJob.isPending ? "Deleting…" : "Delete"}
        </button>
      </div>

      {/* JD text */}
      <div>
        <h2 className="mb-2 text-sm font-medium text-[#2a1a10]/70 uppercase tracking-wider">
          Job description
        </h2>
        <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/50 p-5 text-sm text-[#2a1a10]/80 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
          {job.jdText}
        </div>
      </div>

      {/* Actions */}
      <div>
        <h2 className="mb-3 text-sm font-medium text-[#2a1a10]/70 uppercase tracking-wider">
          Generate
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <ActionCard
            title="Tailored resume"
            description="Rewrite your resume to match this JD"
            href={`/resumes?jobId=${jobId}`}
            count={job.tailoredResumes.length}
          />
          <ActionCard
            title="Cover letter"
            description="Generate a cover letter for this role"
            href={`/cover-letters?jobId=${jobId}`}
            count={job.coverLetters.length}
          />
          <ActionCard
            title="Interview Q&A"
            description="Prepare answers for likely questions"
            href={`/interview-qa?jobId=${jobId}`}
            count={job.qaSets.length}
          />
          <ActionCard
            title="Concept topics"
            description="Key concepts to study for this role"
            href={`/concepts?jobId=${jobId}`}
            count={job.topicSets.length}
          />
        </div>
      </div>

      {totalArtifacts > 0 && (
        <p className="text-xs text-[#2a1a10]/40">
          {totalArtifacts} artifact{totalArtifacts !== 1 ? "s" : ""} generated for this job.
        </p>
      )}
    </div>
  );
}

function ActionCard({
  title,
  description,
  href,
  count,
}: {
  title: string;
  description: string;
  href: string;
  count: number;
}) {
  return (
    <Link
      href={href}
      className="group block rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-4 transition hover:border-[#5a3825]/30 hover:shadow-sm"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#2a1a10] group-hover:underline">{title}</p>
          <p className="mt-0.5 text-xs text-[#2a1a10]/50">{description}</p>
        </div>
        {count > 0 && (
          <span className="ml-2 shrink-0 rounded-full px-2 py-0.5 text-xs font-medium text-[#f5ecdc]" style={{ background: TINT }}>
            {count}
          </span>
        )}
      </div>
    </Link>
  );
}
