"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dayjs from "dayjs";
import { ArrowLeft, Briefcase, ExternalLink, Trash2 } from "lucide-react";
import { useDeleteJob, useJob } from "../hooks/useJobs";
import { DeleteJobDialog } from "./DeleteJobDialog";

interface JobDetailViewProps {
  jobId: string;
}

export function JobDetailView({ jobId }: JobDetailViewProps) {
  const router = useRouter();
  const query = useJob(jobId);
  const del = useDeleteJob();
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    const code = (query.error as { data?: { code?: string } } | null)?.data?.code;
    if (code === "NOT_FOUND") {
      router.replace("/jobs?missing=1");
    } else if (code === "UNAUTHORIZED") {
      router.replace("/login");
    }
  }, [query.error, router]);

  if (query.isLoading) {
    return <DetailSkeleton />;
  }

  if (query.isError || !query.data) {
    return (
      <div
        role="alert"
        className="rounded-md border border-red-200 bg-red-50 p-6 text-sm text-red-700"
      >
        {query.error?.message ?? "Unable to load job."}
      </div>
    );
  }

  const job = query.data;

  return (
    <>
      <nav className="mb-6">
        <Link
          href="/jobs"
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-medium text-[var(--muted)] hover:text-[var(--fg)] focus:outline-none focus-visible:underline"
        >
          <ArrowLeft size={16} aria-hidden />
          Back to jobs
        </Link>
      </nav>

      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-indigo-50 text-[var(--primary)]">
            <Briefcase size={22} aria-hidden />
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--fg)]">{job.title}</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {job.company} · {dayjs(job.createdAt).format("MMM D, YYYY")}
            </p>
            {job.url ? (
              <a
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--primary)] hover:underline"
              >
                <ExternalLink size={14} aria-hidden />
                View source posting
              </a>
            ) : null}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border border-red-200 bg-white px-4 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
        >
          <Trash2 size={16} aria-hidden />
          Delete
        </button>
      </header>

      <section className="mb-10 rounded-lg border border-[var(--border)] bg-white p-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
          Job description
        </h2>
        <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[var(--fg)]">
          {job.jdText}
        </pre>
      </section>

      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
          Linked artifacts
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ArtifactGroup label="Tailored resumes" items={job.tailoredResumes} />
          <ArtifactGroup label="Cover letters" items={job.coverLetters} />
          <ArtifactGroup label="Q&A sets" items={job.qaSets} />
          <ArtifactGroup label="Topic sets" items={job.topicSets} />
        </div>
      </section>

      <DeleteJobDialog
        open={confirmOpen}
        jobTitle={job.title}
        pending={del.isPending}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          try {
            await del.mutateAsync({ jobId: job.id });
            router.push("/jobs");
          } catch {
            // surface via mutation state
          }
        }}
      />
    </>
  );
}

function ArtifactGroup({
  label,
  items,
}: {
  label: string;
  items: ReadonlyArray<{ id: string; createdAt: number }>;
}) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-[var(--fg)]">{label}</h3>
        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-[var(--primary)]">
          {items.length}
        </span>
      </div>
      {items.length === 0 ? (
        <p className="mt-3 text-xs text-[var(--muted)]">No items yet.</p>
      ) : (
        <ul className="mt-3 space-y-1.5">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between text-xs">
              <span className="truncate font-mono text-[var(--fg)]">{item.id}</span>
              <span className="ml-2 shrink-0 text-[var(--muted)]">
                {dayjs(item.createdAt).format("MMM D")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div role="status" aria-label="Loading job" className="space-y-6">
      <div className="h-4 w-32 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
      <div className="space-y-2">
        <div className="h-6 w-2/3 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
      </div>
      <div className="h-64 animate-pulse rounded-lg bg-slate-200 motion-reduce:animate-none" />
    </div>
  );
}
