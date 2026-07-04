"use client";

import Link from "next/link";
import { use } from "react";
import { trpc } from "@/lib/trpc/client";
import { useRouter } from "next/navigation";
import { TINT } from "@/components/site/theme";
import { GenerateQaForm } from "@/features/interview-qa/components/GenerateQaForm";
import { GenerateTopicsButton } from "@/features/concept-topics/components/GenerateTopicsButton";
import { QaList } from "@/features/interview-qa/components/QaList";
import { TopicList } from "@/features/concept-topics/components/TopicList";

interface Props {
  params: Promise<{ id: string }>;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#d9c9ad] bg-[#fbf6ea] p-6 space-y-4">
      <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#2a1a10]/55">{title}</h2>
      {children}
    </div>
  );
}

export default function JobDetailPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data: job, isPending, isError } = trpc.jobs.get.useQuery({ jobId: id });
  const resumeQuery = trpc.resume.list.useQuery({ limit: 50 });

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  const generateCoverLetter = trpc.tailor.coverLetter.useMutation({
    onSuccess(data) {
      router.push(`/cover-letters/${data.coverLetterId}`);
    },
  });

  if (isPending) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-[#2a1a10]/8" />
          <div className="h-4 w-32 animate-pulse rounded-lg bg-[#2a1a10]/8" />
          <div className="mt-6 h-64 animate-pulse rounded-2xl bg-[#2a1a10]/8" />
        </div>
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          Job not found.{" "}
          <Link href="/jobs" className="underline underline-offset-2">
            Back to jobs
          </Link>
        </div>
      </div>
    );
  }

  const resumes = resumeQuery.data?.items ?? [];
  const firstResumeId = resumes[0]?.id;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/jobs"
            className="font-mono text-[11px] uppercase tracking-widest text-[#2a1a10]/45 transition hover:text-[#2a1a10]/70"
          >
            ← Jobs
          </Link>
          <h1 className="mt-2 font-serif text-2xl tracking-tight text-[#2a1a10]">{job.title}</h1>
          <p className="mt-0.5 text-sm text-[#2a1a10]/65">{job.company}</p>
          <p className="mt-1 font-mono text-[11px] text-[#2a1a10]/45">Added {formatDate(job.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-[#d9c9ad] px-4 py-2 text-sm text-[#2a1a10]/70 transition hover:border-[#5a3825]/40 hover:text-[#2a1a10]"
            >
              View posting ↗
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              if (confirm("Delete this job?")) {
                deleteJob.mutate({ jobId: id });
              }
            }}
            disabled={deleteJob.isPending}
            className="rounded-full border border-red-200 px-4 py-2 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-60"
          >
            {deleteJob.isPending ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>

      {/* Cover letters */}
      <Section title="Cover Letters">
        {job.coverLetters.length > 0 ? (
          <div className="space-y-2">
            {job.coverLetters.map((cl) => (
              <Link
                key={cl.id}
                href={`/cover-letters/${cl.id}`}
                className="flex items-center justify-between rounded-xl border border-[#d9c9ad] bg-white/60 px-4 py-3 text-sm transition hover:border-[#5a3825]/40"
              >
                <span className="text-[#2a1a10]">Cover letter</span>
                <span className="text-xs text-[#2a1a10]/45">{formatDate(cl.createdAt)} →</span>
              </Link>
            ))}
          </div>
        ) : null}

        {resumes.length > 0 ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-[#2a1a10]/55">Generate with resume:</span>
            {resumes.slice(0, 4).map((r) => (
              <button
                key={r.id}
                onClick={() => generateCoverLetter.mutate({ resumeId: r.id, jobId: id })}
                disabled={generateCoverLetter.isPending}
                className="rounded-full border border-[#d9c9ad] px-3 py-1 text-xs text-[#5a3825] transition hover:border-[#5a3825]/40 disabled:opacity-50"
              >
                {generateCoverLetter.isPending ? "Generating…" : (r.name ?? "Untitled")}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#2a1a10]/50">
            <Link href="/resumes/new" className="underline">Add a resume</Link> first to generate a cover letter.
          </p>
        )}
        {generateCoverLetter.error && (
          <p className="text-xs text-red-600">{generateCoverLetter.error.message}</p>
        )}
      </Section>

      {/* Q&A sets */}
      <Section title="Interview Q&amp;A">
        {job.qaSets.length > 0 && firstResumeId && (
          <div className="mb-2 space-y-3">
            {job.qaSets.map((qs) => (
              <details key={qs.id} className="rounded-xl border border-[#d9c9ad]">
                <summary className="cursor-pointer select-none px-4 py-3 text-xs text-[#2a1a10]/55">
                  Q&A set — {formatDate(qs.createdAt)}
                </summary>
                <div className="px-4 pb-4">
                  <QaList qaSetId={qs.id} />
                </div>
              </details>
            ))}
          </div>
        )}

        {firstResumeId ? (
          <GenerateQaForm
            resumeId={firstResumeId}
            jobId={id}
            onGenerated={() => utils.jobs.get.invalidate({ jobId: id })}
          />
        ) : (
          <p className="text-sm text-[#2a1a10]/50">
            <Link href="/resumes/new" className="underline">Add a resume</Link> first to generate Q&A.
          </p>
        )}
      </Section>

      {/* Concept topics */}
      <Section title="Concept Topics">
        {job.topicSets.length > 0 && (
          <TopicList jobId={id} />
        )}

        {firstResumeId ? (
          <GenerateTopicsButton
            resumeId={firstResumeId}
            jobId={id}
            onGenerated={() => utils.jobs.get.invalidate({ jobId: id })}
          />
        ) : (
          <p className="text-sm text-[#2a1a10]/50">
            <Link href="/resumes/new" className="underline">Add a resume</Link> first to extract topics.
          </p>
        )}
      </Section>

      {/* JD */}
      <Section title="Job Description">
        <pre className="whitespace-pre-wrap text-sm leading-relaxed text-[#2a1a10]/80 font-sans">
          {job.jdText}
        </pre>
      </Section>
    </div>
  );
}
