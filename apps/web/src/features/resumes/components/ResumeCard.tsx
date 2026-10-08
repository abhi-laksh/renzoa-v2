"use client";

import Link from "next/link";
import dayjs from "dayjs";
import { ResumeStatusBadge } from "./ResumeStatusBadge";

interface ResumeCardProps {
  resume: {
    id: string;
    name: string | null;
    parseStatus: string | null;
    createdAt: number;
  };
}

export function ResumeCard({ resume }: ResumeCardProps) {
  const displayName = resume.name ?? "Untitled Resume";
  return (
    <Link
      href={`/resumes/${resume.id}`}
      className="block rounded-lg border border-border bg-surface p-4 transition hover:border-accent hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="truncate font-medium text-fg">{displayName}</p>
        <ResumeStatusBadge status={resume.parseStatus ?? "queued"} />
      </div>
      <p className="mt-3 text-xs text-muted/70">
        {dayjs.unix(resume.createdAt / 1000).format("MMM D, YYYY")}
      </p>
    </Link>
  );
}
