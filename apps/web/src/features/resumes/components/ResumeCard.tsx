"use client";

import Link from "next/link";
import type { inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "../../../../../api/src/trpc/router";

type ResumeItem = inferRouterOutputs<AppRouter>["resume"]["list"]["items"][number];

interface Props {
  resume: ResumeItem;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ResumeCard({ resume }: Props) {
  const name = resume.name ?? "Untitled resume";
  const isPartial = resume.parseStatus === "partial";

  return (
    <Link
      href={`/resumes/${resume.id}`}
      className="block rounded-xl border border-[#d9c9ad] bg-[#fbf6ea] p-5 transition hover:border-[#5a3825]/40 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-[#2a1a10]">{name}</p>
          <p className="mt-0.5 text-xs text-[#2a1a10]/50">{formatDate(resume.createdAt)}</p>
        </div>
        {isPartial && (
          <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700">
            Partial
          </span>
        )}
      </div>
    </Link>
  );
}
