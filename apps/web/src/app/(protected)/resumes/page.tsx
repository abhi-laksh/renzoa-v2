"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import dayjs from "dayjs";

export default function ResumesPage() {
  const { data, isLoading, error } = trpc.resume.list.useQuery();

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-fg">Your resumes</h1>
          <p className="mt-1 text-sm text-muted">
            Import from LinkedIn or upload a PDF to get started.
          </p>
        </div>
        <Link
          href="/profile"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg transition hover:opacity-90"
        >
          + Import from LinkedIn
        </Link>
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-border/40" />
          ))}
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600">Failed to load resumes: {error.message}</p>
      )}

      {!isLoading && !error && !data?.length && (
        <div className="rounded-xl border border-dashed border-border py-16 text-center">
          <p className="text-sm text-muted">No resumes yet.</p>
          <p className="mt-2 text-xs text-muted/70">
            Import your LinkedIn profile or upload a PDF resume.
          </p>
          <Link
            href="/profile"
            className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg transition hover:opacity-90"
          >
            Import from LinkedIn
          </Link>
        </div>
      )}

      {data && data.length > 0 && (
        <div className="space-y-3">
          {data.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-border bg-surface p-5 transition hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-fg">
                    {r.title ?? "Untitled resume"}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {r.parseStatus === "complete" ? "Parsed" : r.parseStatus ?? "Processing"}
                    {" · "}
                    {dayjs.unix(r.createdAt / 1000).format("MMM D, YYYY")}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/cover-letters/new?resumeId=${r.id}`}
                    className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted transition hover:text-fg"
                  >
                    Cover letter
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
