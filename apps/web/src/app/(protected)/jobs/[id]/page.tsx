"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import dayjs from "dayjs";

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data: job, isLoading } = trpc.jobs.get.useQuery({ jobId: id });

  const deleteMut = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.replace("/jobs");
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-[#e9dcc1]" />
        ))}
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl py-16 text-center">
        <div className="text-lg font-medium text-[#2a1a10]">Job not found</div>
        <Link href="/jobs" className="mt-4 inline-block text-sm text-[#7a6553] underline">
          Back to jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-[#7a6553]">
        <Link href="/jobs" className="hover:text-[#2a1a10]">Jobs</Link>
        <span>/</span>
        <span className="truncate text-[#2a1a10]">{job.title}</span>
      </div>

      {/* header */}
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#2a1a10]">{job.title}</h1>
          <div className="mt-1 text-sm text-[#7a6553]">{job.company}</div>
          <div className="mt-1 font-mono text-[11px] uppercase tracking-widest text-[#7a6553]">
            {dayjs(job.createdAt).format("MMM D, YYYY")}
          </div>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-xs text-[#7a6553] underline underline-offset-2 hover:text-[#2a1a10]"
            >
              Original posting →
            </a>
          )}
        </div>
        <div className="flex gap-2">
          <Link
            href="/resumes"
            className="rounded-full px-4 py-2 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90"
            style={{ background: TINT }}
          >
            Tailor resume
          </Link>
          <button
            type="button"
            onClick={() => {
              if (confirm("Delete this job?")) deleteMut.mutate({ jobId: id });
            }}
            className="rounded-full border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition"
          >
            Delete
          </button>
        </div>
      </div>

      {/* JD */}
      <div className="mt-6 rounded-2xl border border-[#d9c9ad] bg-white/70 p-5">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553] mb-3">Job description</div>
        <pre className="whitespace-pre-wrap text-sm text-[#2a1a10] leading-relaxed font-sans">{job.jdText}</pre>
      </div>

      {/* attached artifacts */}
      {(job.tailoredResumes.length > 0 || job.coverLetters.length > 0) && (
        <div className="mt-5">
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553] mb-3">Attached artifacts</div>
          <div className="space-y-2">
            {job.tailoredResumes.map((r) => (
              <Link key={r.id} href={`/resumes/${r.id}`} className="flex items-center gap-3 rounded-xl border border-[#d9c9ad] bg-white/60 px-4 py-3 text-sm hover:bg-white transition">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553]">Resume</span>
                <span className="text-[#2a1a10]">{r.id}</span>
              </Link>
            ))}
            {job.coverLetters.map((cl) => (
              <Link key={cl.id} href={`/cover-letters/${cl.id}`} className="flex items-center gap-3 rounded-xl border border-[#d9c9ad] bg-white/60 px-4 py-3 text-sm hover:bg-white transition">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553]">Cover letter</span>
                <span className="text-[#2a1a10]">{cl.id}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
