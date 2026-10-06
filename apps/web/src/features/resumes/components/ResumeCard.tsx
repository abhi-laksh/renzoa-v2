"use client";

import Link from "next/link";
import { ResumeStatusBadge } from "./ResumeStatusBadge";

interface ResumeCardProps {
  id: string;
  title: string | null;
  parseStatus: string | null;
  createdAt: number;
}

export function ResumeCard({ id, title, parseStatus, createdAt }: ResumeCardProps) {
  const displayTitle = title ?? "Untitled resume";
  const date = new Date(createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const isParsed = parseStatus === null || parseStatus === "complete" || parseStatus === "partial";

  return (
    <div className="group relative flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-neutral-900">{displayTitle}</p>
        <p className="text-xs text-neutral-500">{date}</p>
      </div>
      <div className="flex items-center gap-3">
        {!isParsed && <ResumeStatusBadge status={parseStatus} />}
        {isParsed && (
          <Link
            href={`/resumes/${id}/edit`}
            className="rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-neutral-700"
          >
            Open
          </Link>
        )}
      </div>
    </div>
  );
}
