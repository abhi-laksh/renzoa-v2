"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";

function ArtifactSection({
  title,
  items,
  basePath,
}: {
  title: string;
  items: { id: string; createdAt: number }[];
  basePath: string;
}) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "var(--muted)" }}>
        {title}
      </p>
      <ul className="space-y-1">
        {items.map((a) => (
          <li key={a.id}>
            <Link
              href={`${basePath}/${a.id}`}
              className="text-sm underline underline-offset-2"
              style={{ color: "var(--primary)" }}
            >
              {dayjs(a.createdAt).format("MMM D, YYYY HH:mm")}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function JobDetailView({ jobId }: { jobId: string }) {
  const router = useRouter();
  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId });
  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess: () => router.push("/jobs"),
  });

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-64 rounded-lg" style={{ background: "var(--border)" }} />
        <div className="h-4 w-40 rounded" style={{ background: "var(--border)" }} />
        <div className="h-48 rounded-xl" style={{ background: "var(--border)" }} />
      </div>
    );
  }

  if (error || !job) {
    return <p className="text-sm text-red-600">Job not found.</p>;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold font-serif">{job.title}</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
            {job.company} · Saved {dayjs(job.createdAt).format("MMM D, YYYY")}
          </p>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-sm underline underline-offset-2"
              style={{ color: "var(--accent)" }}
            >
              View original posting ↗
            </a>
          )}
        </div>
        <button
          onClick={() => {
            if (confirm("Delete this job? This cannot be undone.")) {
              deleteJob.mutate({ jobId: job.id });
            }
          }}
          disabled={deleteJob.isPending}
          className="shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium text-red-600 border-red-200 hover:bg-red-50 transition disabled:opacity-50"
        >
          {deleteJob.isPending ? "Deleting…" : "Delete"}
        </button>
      </div>

      {/* AI actions */}
      <div className="flex flex-wrap gap-2">
        <Link
          href={`/cover-letters/new?jobId=${job.id}`}
          className="rounded-lg px-4 py-2 text-sm font-medium border transition hover:bg-black/5"
          style={{ borderColor: "var(--border)" }}
        >
          ✉️ Generate cover letter
        </Link>
      </div>

      {/* Attached artifacts */}
      <div
        className="rounded-xl border p-5 space-y-4"
        style={{ borderColor: "var(--border)", background: "var(--surface)" }}
      >
        <p className="text-sm font-semibold">Attached artifacts</p>
        {job.coverLetters.length === 0 && job.tailoredResumes.length === 0 &&
          job.qaSets.length === 0 && job.topicSets.length === 0 && (
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            No AI artifacts generated yet. Use the buttons above to create some.
          </p>
        )}
        <ArtifactSection title="Cover Letters" items={job.coverLetters} basePath="/cover-letters" />
        <ArtifactSection title="Tailored Resumes" items={job.tailoredResumes} basePath="/resumes" />
        <ArtifactSection title="Q&A Sets" items={job.qaSets} basePath="/interview-qa" />
        <ArtifactSection title="Concept Topics" items={job.topicSets} basePath="/concepts" />
      </div>

      {/* JD text */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "var(--muted)" }}>
          Job description
        </p>
        <pre
          className="rounded-xl border p-5 text-sm whitespace-pre-wrap font-sans overflow-auto"
          style={{
            borderColor: "var(--border)",
            background: "var(--surface)",
            color: "var(--fg)",
            maxHeight: "40rem",
          }}
        >
          {job.jdText}
        </pre>
      </div>
    </div>
  );
}
