"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { formatDate } from "@/lib/utils";

const STATUS_LABEL: Record<string, string> = {
  complete: "Parsed",
  partial: "Partially parsed",
};

const STATUS_COLOR: Record<string, string> = {
  complete: "bg-green-100 text-green-700",
  partial: "bg-yellow-100 text-yellow-700",
};

export function ResumeList() {
  const { data, isLoading, error } = trpc.resume.list.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-[#2a1a10]/5" />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-500">Failed to load resumes. Please refresh.</p>;
  }

  const resumes = data ?? [];

  if (resumes.length === 0) {
    return (
      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 px-8 py-14 text-center">
        <div className="text-4xl mb-3">📄</div>
        <h3 className="font-semibold text-[#2a1a10]">No resumes yet</h3>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Upload a PDF to get started.
        </p>
        <Link
          href="/resumes/new"
          className="mt-5 inline-block rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc]"
          style={{ background: "#5a3825" }}
        >
          Upload resume
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {resumes.map((resume) => {
        const label = resume.parseStatus ? STATUS_LABEL[resume.parseStatus] : null;
        const colorClass = resume.parseStatus ? STATUS_COLOR[resume.parseStatus] : null;
        return (
          <Link
            key={resume.id}
            href={`/resumes/${resume.id}`}
            className="flex items-center justify-between rounded-xl border border-[#2a1a10]/10 bg-white px-5 py-4 transition hover:border-[#c89a6a]/60 hover:bg-[#fdf7ef]"
          >
            <div>
              <p className="font-semibold text-[#2a1a10]">
                {resume.title ?? "Untitled resume"}
              </p>
              <p className="mt-0.5 text-xs text-[#2a1a10]/50">
                {formatDate(new Date(resume.createdAt).toISOString())}
              </p>
            </div>
            {label && colorClass && (
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${colorClass}`}>
                {label}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
