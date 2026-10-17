"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { ResumeStatusBadge } from "./ResumeStatusBadge";

export function ResumeList() {
  const { data, isLoading, error } = trpc.resume.list.useQuery({});

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-white/50" />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-700">Failed to load resumes: {error.message}</p>;
  }

  if (!data || data.length === 0) {
    return (
      <div className="rounded-xl border border-[#2a1a10]/10 bg-white/40 px-6 py-12 text-center">
        <p className="text-sm text-[#2a1a10]/60">No resumes yet. Upload your first PDF above.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((resume) => (
        <ResumeCard key={resume.id} resume={resume} />
      ))}
    </div>
  );
}

type ResumeSummary = {
  id: string;
  uploadId: string | null;
  parseStatus: "complete" | "partial" | null;
  basics: { name: string; headline?: string } | null;
  createdAt: number;
  updatedAt: number;
};

function ResumeCard({ resume }: { resume: ResumeSummary }) {
  const name = resume.basics?.name ?? "Untitled Resume";
  const headline = resume.basics?.headline;
  const date = new Date(resume.createdAt).toLocaleDateString();
  const isReady = resume.parseStatus === "complete" || resume.parseStatus === "partial";

  return (
    <div className="flex items-center justify-between rounded-xl border border-[#2a1a10]/10 bg-white/60 px-5 py-4 transition hover:border-[#5a3825]/30 hover:bg-white/80">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="truncate font-medium text-[#2a1a10]">{name}</p>
          <ResumeStatusBadge status={resume.parseStatus} />
        </div>
        {headline && (
          <p className="mt-0.5 truncate text-sm text-[#2a1a10]/60">{headline}</p>
        )}
        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/40">
          Added {date}
        </p>
      </div>
      <div className="ml-4 flex shrink-0 gap-2">
        {isReady && (
          <>
            <Link
              href={`/resumes/${resume.id}/edit`}
              className="rounded-lg border border-[#5a3825]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#5a3825] transition hover:bg-[#5a3825]/5"
            >
              Edit
            </Link>
            <Link
              href={`/resumes/${resume.id}/tailor`}
              className="rounded-lg bg-[#5a3825] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#5a3825]/85"
            >
              Tailor
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
