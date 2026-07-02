"use client";

import Link from "next/link";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";

type ParseStatus = "complete" | "partial" | null;

function StatusBadge({ status }: { status: ParseStatus }) {
  const config = {
    complete: { label: "Parsed", className: "bg-primary/10 text-primary" },
    partial: { label: "Partial", className: "bg-accent/15 text-accent" },
  } as const;

  if (status === "complete" || status === "partial") {
    const { label, className } = config[status];
    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
      >
        {label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-border/40 px-2.5 py-0.5 text-xs font-medium text-muted">
      Processing…
    </span>
  );
}

function CardSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-border bg-surface p-5">
      <div className="h-5 w-2/3 rounded bg-border/60" />
      <div className="mt-4 flex items-center justify-between">
        <div className="h-4 w-20 rounded-full bg-border/50" />
        <div className="h-4 w-24 rounded bg-border/40" />
      </div>
    </div>
  );
}

export default function ResumesPage() {
  const { data: resumes, isLoading, isError, error } = trpc.resume.list.useQuery();

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-12">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-fg">
            Resumes
          </h1>
          <p className="mt-1 text-sm text-muted">
            Upload a PDF and we&apos;ll parse it into structured data.
          </p>
        </div>
        <Link
          href="/resumes/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-fg transition-colors hover:bg-primary/90"
        >
          <UploadIcon className="size-4" />
          Upload PDF
        </Link>
      </div>

      <div className="mt-10">
        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Error */}
        {!isLoading && isError && (
          <div className="rounded-xl border border-border bg-surface p-8 text-center">
            <p className="text-sm font-medium text-fg">
              Couldn&apos;t load your resumes.
            </p>
            <p className="mt-1 text-sm text-muted">
              {error?.message ?? "Please try again in a moment."}
            </p>
          </div>
        )}

        {/* Empty */}
        {!isLoading && !isError && resumes && resumes.length === 0 && (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-surface px-6 py-16 text-center">
            <div className="grid size-14 place-items-center rounded-full bg-bg text-muted">
              <DocumentIcon className="size-7" />
            </div>
            <h2 className="mt-5 text-lg font-semibold text-fg">No resumes yet</h2>
            <p className="mt-1 max-w-sm text-sm text-muted">
              Get started by uploading a PDF. We&apos;ll extract your experience,
              skills, and education automatically.
            </p>
            <Link
              href="/resumes/new"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-fg transition-colors hover:bg-primary/90"
            >
              <UploadIcon className="size-4" />
              Upload your first PDF
            </Link>
          </div>
        )}

        {/* List */}
        {!isLoading && !isError && resumes && resumes.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {resumes.map((resume) => (
              <div
                key={resume.id}
                className="group flex flex-col rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary"
              >
                <div className="flex items-start gap-3">
                  <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-bg text-primary">
                    <DocumentIcon className="size-5" />
                  </div>
                  <h3 className="mt-0.5 min-w-0 flex-1 truncate text-base font-semibold text-fg">
                    {resume.name?.trim() || "Untitled Resume"}
                  </h3>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <StatusBadge status={resume.parseStatus} />
                  <time className="text-xs text-muted">
                    {dayjs(resume.createdAt).format("MMM D, YYYY")}
                  </time>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function UploadIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

function DocumentIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <line x1="10" y1="9" x2="8" y2="9" />
    </svg>
  );
}
