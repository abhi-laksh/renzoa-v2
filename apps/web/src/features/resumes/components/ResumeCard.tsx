"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { ResumeStatusBadge } from "./ResumeStatusBadge";

interface ResumeCardProps {
  resume: {
    id: string;
    parseStatus: string | null;
    createdAt: number;
  };
}

export function ResumeCard({ resume }: ResumeCardProps) {
  const createdAt = new Date(resume.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <Link
      href={`/resumes/${resume.id}`}
      className={cn(
        "group block rounded-2xl border border-neutral-200 bg-white p-5",
        "transition hover:border-neutral-300 hover:shadow-md",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-neutral-900 group-hover:text-[#5a3825]">
            Resume
          </p>
          <p className="mt-0.5 text-xs text-neutral-400">{createdAt}</p>
        </div>
        {resume.parseStatus && (
          <ResumeStatusBadge status={resume.parseStatus} />
        )}
      </div>
    </Link>
  );
}
