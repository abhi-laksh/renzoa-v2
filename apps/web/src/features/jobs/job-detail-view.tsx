"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

interface Props {
  jobId: string;
}

export function JobDetailView({ jobId }: Props) {
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data: job, isLoading, isError } = trpc.jobs.get.useQuery({ jobId });

  const deleteMut = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-1/3 animate-pulse rounded-lg bg-[#2a1a10]/8" />
        <div className="h-4 w-1/4 animate-pulse rounded-lg bg-[#2a1a10]/6" />
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-[#2a1a10]/6" />
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 px-5 py-4 text-sm text-red-700">
        Job not found.{" "}
        <Link href="/jobs" className="underline">
          Back to jobs
        </Link>
      </div>
    );
  }

  const date = new Date(job.createdAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl italic text-[#2a1a10]">{job.title}</h1>
          <p className="mt-0.5 text-sm text-[#2a1a10]/60">{job.company}</p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/40">{date}</p>
        </div>
        <div className="flex items-center gap-2">
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-[#2a1a10]/15 bg-white/70 px-3 py-1.5 text-xs font-medium text-[#2a1a10]/70 transition hover:bg-white"
            >
              View posting ↗
            </a>
          )}
          <button
            onClick={() => {
              if (confirm("Delete this job? This cannot be undone.")) {
                deleteMut.mutate({ jobId });
              }
            }}
            disabled={deleteMut.isPending}
            className="rounded-lg border border-red-100 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-100 disabled:opacity-50"
          >
            {deleteMut.isPending ? "Deleting…" : "Delete job"}
          </button>
        </div>
      </div>

      {/* Artifacts */}
      <div className="grid gap-4 sm:grid-cols-2">
        <ArtifactSection
          title="Tailored resumes"
          items={job.tailoredResumes}
          emptyText="No tailored resumes yet."
          ctaLabel="Tailor resume →"
          ctaHref="/resumes"
        />
        <ArtifactSection
          title="Cover letters"
          items={job.coverLetters}
          emptyText="No cover letters yet."
          ctaLabel="Generate cover letter →"
          ctaHref="/cover-letters"
        />
        <ArtifactSection
          title="Interview Q&A sets"
          items={job.qaSets}
          emptyText="No Q&A sets yet."
          ctaLabel="Generate Q&A →"
          ctaHref="/resumes"
        />
        <ArtifactSection
          title="Topic sets"
          items={job.topicSets}
          emptyText="No topic sets yet."
          ctaLabel="Extract topics →"
          ctaHref="/resumes"
        />
      </div>

      {/* Job description */}
      <div>
        <h2 className="mb-3 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50">
          Job description
        </h2>
        <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/50 px-6 py-5">
          <pre className="whitespace-pre-wrap text-sm leading-relaxed text-[#2a1a10]/80 font-sans">
            {job.jdText}
          </pre>
        </div>
      </div>
    </div>
  );
}

function ArtifactSection({
  title,
  items,
  emptyText,
  ctaLabel,
  ctaHref,
}: {
  title: string;
  items: Array<{ id: string; createdAt: number }>;
  emptyText: string;
  ctaLabel: string;
  ctaHref: string;
}) {
  return (
    <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/50 px-5 py-4">
      <h3 className="mb-3 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50">{title}</h3>
      {items.length === 0 ? (
        <div className="text-center py-4">
          <p className="text-sm text-[#2a1a10]/40">{emptyText}</p>
          <Link
            href={ctaHref}
            className="mt-3 inline-block text-xs font-medium"
            style={{ color: TINT }}
          >
            {ctaLabel}
          </Link>
        </div>
      ) : (
        <ul className="space-y-1.5">
          {items.map((item) => {
            const d = new Date(item.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            });
            return (
              <li key={item.id} className="flex items-center justify-between text-sm">
                <span className="font-mono text-[11px] text-[#2a1a10]/50">{item.id.slice(0, 8)}…</span>
                <span className="font-mono text-[10px] text-[#2a1a10]/35">{d}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
