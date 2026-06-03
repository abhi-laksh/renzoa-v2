"use client";

import Link from "next/link";
import { use } from "react";
import dayjs from "dayjs";
import { ChevronDown } from "lucide-react";
import { trpc } from "@/lib/trpc/client";
import { useGet } from "@/features/interview-qa/hooks/useInterviewQa";
import { QaSetView } from "@/features/interview-qa/components/QaSetView";
import { STRATEGY_LABEL } from "@/features/interview-qa/constants";

export default function InterviewQaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const set = useGet(id);
  const job = trpc.jobs.get.useQuery(
    { jobId: set.data?.jobId ?? "" },
    { enabled: Boolean(set.data?.jobId) },
  );

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link
          href="/interview-qa"
          className="inline-flex items-center gap-1 text-muted transition-colors duration-150 ease-out hover:text-primary cursor-pointer"
        >
          <ChevronDown className="h-4 w-4 rotate-90" aria-hidden="true" />
          Back to Interview Q&A
        </Link>
      </nav>

      {set.isLoading ? (
        <div
          aria-busy="true"
          className="h-32 animate-pulse rounded-lg border border-border bg-surface"
        />
      ) : set.isError ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {set.error.message}
        </div>
      ) : set.data ? (
        <>
          <header className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                {STRATEGY_LABEL[set.data.strategy]}
              </span>
              <span className="text-xs text-muted">
                {set.data.itemCount} question
                {set.data.itemCount === 1 ? "" : "s"}
              </span>
              <span aria-hidden="true" className="text-xs text-muted">
                ·
              </span>
              <span className="text-xs text-muted">
                {dayjs(set.data.createdAt).format("MMM D, YYYY")}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-fg sm:text-3xl">
              {job.data
                ? `${job.data.title} - ${job.data.company}`
                : "Q&A set"}
            </h1>
          </header>

          <QaSetView items={set.data.items} />
        </>
      ) : null}
    </div>
  );
}
