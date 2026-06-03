"use client";

import Link from "next/link";
import { Lightbulb } from "lucide-react";
import { useList } from "../hooks/useConcepts";

function formatDate(ms: number): string {
  try {
    return new Date(ms).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return new Date(ms).toISOString();
  }
}

export interface TopicSetListProps {
  filter?: { resumeId?: string; jobId?: string };
}

export function TopicSetList({ filter }: TopicSetListProps) {
  const { data, isLoading, isError, error } = useList(filter);

  if (isLoading) {
    return (
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <li
            key={i}
            aria-hidden
            className="h-32 animate-pulse rounded-xl border border-[#E2E8F0] bg-white motion-reduce:animate-none"
          />
        ))}
      </ul>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        Failed to load topic sets. {error?.message}
      </div>
    );
  }

  const rows = data ?? [];

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-start gap-2 rounded-xl border border-dashed border-[#C7D2FE] bg-white px-6 py-10 text-left">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF2FF] text-[#6366F1]">
          <Lightbulb className="h-6 w-6" aria-hidden />
        </div>
        <p className="text-base font-semibold text-[#1E1B4B]">
          No concept sets yet
        </p>
        <p className="text-sm text-[#64748B]">
          Generate one by picking a resume and a job above.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {rows.map((row) => (
        <li key={row.id}>
          <Link
            href={`/concepts/${row.id}`}
            className="group flex h-full cursor-pointer flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors duration-200 hover:border-[#6366F1] hover:bg-[#F5F3FF] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#6366F1]/30"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4338CA]">
                <Lightbulb className="h-3.5 w-3.5" aria-hidden />
                {row.strategy}
              </span>
              <span className="text-xs font-medium text-[#64748B]">
                {formatDate(row.createdAt)}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <p className="text-sm font-semibold text-[#1E1B4B]">
                Job {row.jobId}
              </p>
              <p className="text-xs text-[#64748B]">
                Resume {row.resumeId}
              </p>
            </div>

            <div className="mt-auto flex items-center justify-between">
              <span className="text-sm font-semibold text-[#6366F1]">
                {row.topicCount} topics
              </span>
              <span className="text-xs font-medium text-[#6366F1] underline-offset-2 group-hover:underline">
                View
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
