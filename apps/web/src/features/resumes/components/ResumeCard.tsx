"use client";

import Link from "next/link";
import { ResumeStatusBadge } from "./ResumeStatusBadge";
import type { inferProcedureOutput } from "@trpc/server";
import type { AppRouter } from "../../../../api/src/trpc/router";

type ResumeItem = inferProcedureOutput<AppRouter["resume"]["list"]>[number];

interface Props {
  resume: ResumeItem;
}

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ResumeCard({ resume }: Props) {
  const name = resume.data?.basics?.name ?? resume.title ?? "Untitled resume";
  const headline = resume.data?.basics?.headline;

  return (
    <Link
      href={`/resumes/${resume.id}`}
      className="group block rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:border-neutral-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-neutral-900 group-hover:text-[#5a3825]">{name}</p>
          {headline && (
            <p className="mt-0.5 truncate text-sm text-neutral-500">{headline}</p>
          )}
        </div>
        <ResumeStatusBadge status={resume.parseStatus} />
      </div>
      <p className="mt-3 font-mono text-[11px] uppercase tracking-wider text-neutral-400">
        {formatDate(resume.createdAt)}
      </p>
    </Link>
  );
}
