"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { trpc } from "@/lib/trpc/client";

dayjs.extend(relativeTime);

interface JobDetailViewProps {
  jobId: string;
}

export function JobDetailView({ jobId }: JobDetailViewProps) {
  const router = useRouter();
  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId });
  const utils = trpc.useUtils();

  const deleteMutation = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.replace("/jobs");
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[var(--border)]" />
        <div className="h-4 w-32 animate-pulse rounded bg-[var(--border)]" />
        <div className="mt-6 h-48 animate-pulse rounded-xl bg-[var(--border)]" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error?.message ?? "Job not found"}
      </p>
    );
  }

  const artifactCount =
    job.tailoredResumes.length +
    job.coverLetters.length +
    job.qaSets.length +
    job.topicSets.length;

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[var(--fg)]">{job.title}</h1>
            <p className="mt-0.5 text-sm text-[var(--muted)]">{job.company}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (confirm("Delete this job? This cannot be undone.")) {
                deleteMutation.mutate({ jobId });
              }
            }}
            disabled={deleteMutation.isPending}
            className="shrink-0 rounded-full border border-red-200 px-3 py-1 text-xs text-red-600 transition hover:bg-red-50 disabled:opacity-60"
          >
            {deleteMutation.isPending ? "Deleting…" : "Delete"}
          </button>
        </div>

        <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--muted)]">
          <span>Saved {dayjs(job.createdAt).fromNow()}</span>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              View posting ↗
            </a>
          )}
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-sm font-medium text-[var(--fg)]">Job description</h2>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
          <pre className="whitespace-pre-wrap font-sans text-sm text-[var(--fg)] leading-relaxed">
            {job.jdText}
          </pre>
        </div>
      </section>

      {artifactCount > 0 ? (
        <section>
          <h2 className="mb-3 text-sm font-medium text-[var(--fg)]">Generated artifacts</h2>
          <div className="space-y-2">
            {job.tailoredResumes.map((a) => (
              <ArtifactRow key={a.id} label="Tailored resume" id={a.id} createdAt={a.createdAt} />
            ))}
            {job.coverLetters.map((a) => (
              <ArtifactRow key={a.id} label="Cover letter" id={a.id} createdAt={a.createdAt} />
            ))}
            {job.qaSets.map((a) => (
              <ArtifactRow key={a.id} label="Interview Q&A" id={a.id} createdAt={a.createdAt} />
            ))}
            {job.topicSets.map((a) => (
              <ArtifactRow key={a.id} label="Concept topics" id={a.id} createdAt={a.createdAt} />
            ))}
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-dashed border-[var(--border)] px-6 py-8 text-center">
          <p className="text-sm text-[var(--muted)]">No artifacts yet.</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Go to your resumes to tailor one against this job.
          </p>
          <Link
            href="/resumes"
            className="mt-4 inline-block rounded-full bg-[var(--primary)] px-5 py-2 text-sm font-medium text-[var(--primary-fg)] transition hover:opacity-90"
          >
            Go to resumes
          </Link>
        </section>
      )}
    </div>
  );
}

function ArtifactRow({
  label,
  id,
  createdAt,
}: {
  label: string;
  id: string;
  createdAt: number;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
      <div>
        <p className="text-sm font-medium text-[var(--fg)]">{label}</p>
        <p className="text-xs text-[var(--muted)]">{dayjs(createdAt).fromNow()}</p>
      </div>
      <span className="font-mono text-[10px] text-[var(--muted)]">{id.slice(0, 8)}…</span>
    </div>
  );
}
