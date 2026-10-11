"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { cn } from "@/lib/utils";
import { ResumeCard } from "./ResumeCard";

interface ResumeListProps {
  className?: string;
}

export function ResumeList({ className }: ResumeListProps) {
  const { data, isLoading, error, refetch } = trpc.resume.list.useQuery();

  if (isLoading) {
    return (
      <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)} aria-busy="true">
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            className="h-[118px] animate-pulse rounded-xl border border-[#5a3825]/10 bg-[#fbf6ea]"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800", className)}>
        <p>Could not load your resumes. {error.message}</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-3 font-medium underline underline-offset-2"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div
        className={cn(
          "flex flex-col items-center rounded-xl border border-dashed border-[#5a3825]/25 bg-[#fbf6ea] px-6 py-16 text-center",
          className,
        )}
      >
        <h2 className="font-serif text-xl tracking-tight">No resumes yet</h2>
        <p className="mt-2 max-w-sm text-sm text-[#2a1a10]/65">
          Upload an existing PDF resume and we will turn it into an editable, structured draft.
        </p>
        <Link
          href="/resumes/new"
          className="mt-6 rounded-lg bg-[#5a3825] px-4 py-2 text-sm font-medium text-[#f5ecdc] transition hover:bg-[#2a1a10]"
        >
          Upload your first resume
        </Link>
      </div>
    );
  }

  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {data.map((resume) => (
        <ResumeCard key={resume.id} resume={resume} />
      ))}
    </div>
  );
}
