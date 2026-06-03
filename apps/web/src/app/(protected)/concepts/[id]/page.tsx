"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lightbulb } from "lucide-react";
import { useGet } from "@/features/concepts/hooks/useConcepts";
import { TopicSetView } from "@/features/concepts/components/TopicSetView";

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

export default function ConceptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: summary, isLoading, isError, error } = useGet(id);

  // Topics are not returned by `concepts.list`. When the detail page is reached
  // straight after generation, GenerateForm stashes the topics in
  // sessionStorage so we can render them without an extra round-trip.
  const [topics, setTopics] = useState<string[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.sessionStorage.getItem(`concepts:topics:${id}`);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setTopics(parsed.filter((t): t is string => typeof t === "string"));
        }
      }
    } catch {
      // Ignore malformed cache.
    }
  }, [id]);

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-8 px-6 py-12">
      <Link
        href="/concepts"
        className="inline-flex w-fit cursor-pointer items-center gap-2 text-sm font-semibold text-[#6366F1] transition-opacity duration-200 hover:opacity-80 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#6366F1]/30"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to concepts
      </Link>

      <header className="flex flex-col gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF2FF] text-[#6366F1]">
          <Lightbulb className="h-6 w-6" aria-hidden />
        </div>
        <h1 className="text-3xl font-bold text-[#1E1B4B]">Topic set</h1>
        {isLoading && (
          <p className="text-sm text-[#64748B]">Loading topic set…</p>
        )}
        {isError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            Failed to load topic set. {error?.message}
          </p>
        )}
        {summary && (
          <dl className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:grid-cols-3">
            <div className="flex flex-col gap-1">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                Strategy
              </dt>
              <dd className="text-sm font-semibold text-[#1E1B4B]">
                {summary.strategy}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                Topics
              </dt>
              <dd className="text-sm font-semibold text-[#1E1B4B]">
                {summary.topicCount}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                Created
              </dt>
              <dd className="text-sm font-semibold text-[#1E1B4B]">
                {formatDate(summary.createdAt)}
              </dd>
            </div>
          </dl>
        )}
      </header>

      <section
        aria-labelledby="topics-heading"
        className="flex flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-white p-6"
      >
        <h2
          id="topics-heading"
          className="text-lg font-semibold text-[#1E1B4B]"
        >
          Topics
        </h2>
        <div aria-live="polite" aria-atomic="false">
          <TopicSetView topics={topics} />
        </div>
        {topics.length === 0 && !isLoading && (
          <p className="text-xs text-[#64748B]">
            Topics are kept in this tab&apos;s session after generation. Refresh
            from the original generate action to repopulate.
          </p>
        )}
      </section>
    </main>
  );
}
