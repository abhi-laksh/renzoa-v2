"use client";

import Link from "next/link";
import { MessageCircleQuestion, Sparkles, Trash2 } from "lucide-react";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";
import { useList } from "../hooks/useInterviewQa";
import { STRATEGY_LABEL } from "../constants";
import { cn } from "@/lib/utils";

interface QaListProps {
  onGenerateClick?: () => void;
}

export function QaList({ onGenerateClick }: QaListProps) {
  const list = useList();
  const jobsQuery = trpc.jobs.list.useQuery({ limit: 50 });

  const jobMap = new Map(
    jobsQuery.data?.items.map((j) => [j.id, j]) ?? [],
  );

  if (list.isLoading) {
    return (
      <ul className="flex flex-col gap-3" aria-busy="true">
        {Array.from({ length: 3 }).map((_, i) => (
          <li
            key={i}
            className="h-24 animate-pulse rounded-lg border border-border bg-surface"
          />
        ))}
      </ul>
    );
  }

  if (list.isError) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        Failed to load Q&A sets: {list.error.message}
      </div>
    );
  }

  const items = list.data ?? [];

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed border-border bg-surface px-6 py-12 text-center">
        <span
          aria-hidden="true"
          className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary"
        >
          <MessageCircleQuestion className="h-6 w-6" />
        </span>
        <div>
          <p className="text-base font-semibold text-fg">
            No Q&A sets yet
          </p>
          <p className="mt-1 text-sm text-muted">
            Generate your first Q&A set tailored to a job.
          </p>
        </div>
        {onGenerateClick && (
          <button
            type="button"
            onClick={onGenerateClick}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-md bg-cta px-5 py-2.5 text-sm font-semibold text-white",
              "transition-opacity duration-150 ease-out cursor-pointer hover:opacity-90",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
            )}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Generate your first Q&A set
          </button>
        )}
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((set) => {
        const job = jobMap.get(set.jobId);
        return (
          <li key={set.id}>
            <QaSetCard
              id={set.id}
              jobTitle={
                job ? `${job.title} - ${job.company}` : "Job removed"
              }
              strategy={STRATEGY_LABEL[set.strategy]}
              itemCount={set.itemCount}
              createdAt={set.createdAt}
            />
          </li>
        );
      })}
    </ul>
  );
}

function QaSetCard(props: {
  id: string;
  jobTitle: string;
  strategy: string;
  itemCount: number;
  createdAt: number;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface px-5 py-4 transition-colors duration-150 ease-out hover:border-primary/40 sm:flex-row sm:items-center sm:justify-between">
      <Link
        href={`/interview-qa/${props.id}`}
        className="flex-1 cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        <div className="flex flex-col gap-1">
          <span className="text-base font-semibold text-fg">
            {props.jobTitle}
          </span>
          <span className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
              {props.strategy}
            </span>
            <span>
              {props.itemCount} question{props.itemCount === 1 ? "" : "s"}
            </span>
            <span aria-hidden="true">·</span>
            <span>{dayjs(props.createdAt).format("MMM D, YYYY")}</span>
          </span>
        </div>
      </Link>

      <div className="flex items-center gap-2">
        <Link
          href={`/interview-qa/${props.id}`}
          className={cn(
            "inline-flex min-h-11 items-center justify-center rounded-md border border-primary px-4 py-2 text-sm font-semibold text-primary",
            "transition-colors duration-150 ease-out cursor-pointer hover:bg-primary hover:text-primary-fg",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
          )}
        >
          View
        </Link>
        <button
          type="button"
          aria-label="Delete Q&A set (not yet supported)"
          disabled
          title="Delete is not yet supported"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border bg-surface px-3 py-2 text-muted cursor-not-allowed opacity-60"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
