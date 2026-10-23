"use client";

export const dynamic = "force-dynamic";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { formatDate } from "@/lib/utils";

const STATUS_LABELS: Record<string, { label: string; class: string }> = {
  complete: { label: "Parsed", class: "bg-green-100 text-green-800" },
  partial: { label: "Partial", class: "bg-yellow-100 text-yellow-800" },
};

export default function ResumesPage() {
  const { data, isLoading, isError } = trpc.resume.list.useQuery({});

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-neutral-900">Your resumes</h1>
        <Link
          href="/resumes/new"
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 transition"
        >
          + New resume
        </Link>
      </div>

      {isLoading && (
        <div className="mt-8 space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-16 animate-pulse rounded-xl bg-neutral-100" />
          ))}
        </div>
      )}

      {isError && (
        <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Failed to load resumes. Please refresh.
        </div>
      )}

      {!isLoading && !isError && data?.items.length === 0 && (
        <div className="mt-16 flex flex-col items-center gap-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 text-2xl">
            📄
          </div>
          <p className="text-neutral-500">No resumes yet.</p>
          <Link
            href="/resumes/new"
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 transition"
          >
            Upload your first resume
          </Link>
        </div>
      )}

      {!isLoading && !isError && data && data.items.length > 0 && (
        <ul className="mt-6 space-y-3">
          {data.items.map((r) => {
            const badge = r.parseStatus ? STATUS_LABELS[r.parseStatus] : null;
            return (
              <li key={r.id}>
                <Link
                  href={`/resumes/${r.id}`}
                  className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-5 py-4 hover:border-neutral-400 transition"
                >
                  <div>
                    <p className="font-medium text-neutral-900">
                      {r.name ?? r.title ?? "Untitled resume"}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {formatDate(new Date(r.createdAt))}
                    </p>
                  </div>
                  {badge && (
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.class}`}>
                      {badge.label}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
