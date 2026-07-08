"use client";

import Link from "next/link";
import { use } from "react";
import { trpc } from "@/lib/trpc/client";
import dayjs from "dayjs";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default function CoverLetterDetailPage({ params }: Props) {
  const { id } = use(params);
  const { data, isLoading, error } = trpc.coverLetter.get.useQuery({ id });

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex items-center gap-3">
        <Link
          href="/cover-letters"
          className="inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--fg)]"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Cover letters
        </Link>
      </div>

      {isLoading && (
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded bg-[var(--border)]" />
          <div className="h-96 animate-pulse rounded-xl bg-[var(--border)]" />
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error.message}
        </div>
      )}

      {data && (
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-xs capitalize text-[var(--muted)]">
                  {data.tone}
                </span>
                <span className="text-xs text-[var(--muted)]">
                  {dayjs(data.createdAt).format("MMM D, YYYY")}
                </span>
              </div>
            </div>
            <Link
              href={`/cover-letters/${id}/edit`}
              className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--fg)] transition hover:bg-[var(--border)]/40"
            >
              Edit
            </Link>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[var(--fg)]">
              {data.body}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
