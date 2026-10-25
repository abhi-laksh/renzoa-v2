"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

interface Props {
  jobId: string;
}

export function JobDetail({ jobId }: Props) {
  const router = useRouter();
  const { data, isLoading, error } = trpc.jobs.get.useQuery({ jobId });
  const utils = trpc.useUtils();

  const deleteMut = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-xl bg-[#fdf8ec]" />;
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error?.message ?? "Job not found."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl tracking-tight text-[#2a1a10]">{data.title}</h2>
            <p className="mt-1 text-sm text-[#7a6553]">{data.company}</p>
            {data.url && (
              <a
                href={data.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 block font-mono text-xs text-[#c89a6a] hover:underline"
              >
                {data.url}
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              if (confirm("Delete this job? This will also delete attached artifacts.")) {
                deleteMut.mutate({ jobId });
              }
            }}
            disabled={deleteMut.isPending}
            className="shrink-0 rounded-lg border border-red-200 px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-red-600 transition hover:bg-red-50 disabled:opacity-40"
          >
            {deleteMut.isPending ? "Deleting…" : "Delete"}
          </button>
        </div>

        <div className="mt-6 rounded-lg bg-[#f6efe2] p-4">
          <p className="mb-1 font-mono text-xs uppercase tracking-wider text-[#7a6553]">
            Job description
          </p>
          <p className="whitespace-pre-wrap text-sm text-[#2a1a10]">{data.jdText}</p>
        </div>
      </div>

      <div className="rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-6">
        <p className="mb-4 font-mono text-xs uppercase tracking-wider text-[#7a6553]">
          AI tools for this job
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href={`/cover-letters/new?jobId=${data.id}`}
            className="flex items-center gap-3 rounded-lg border border-[#d9c9ad] p-4 transition hover:border-[#5a3825]/50 hover:shadow-sm"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-md bg-[#5a3825]/10">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5a3825" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </span>
            <div>
              <p className="text-sm font-medium text-[#2a1a10]">Cover letter</p>
              <p className="text-xs text-[#7a6553]">Generate a tailored cover letter</p>
            </div>
          </Link>
          <Link
            href={`/interview-qa/new?jobId=${data.id}`}
            className="flex items-center gap-3 rounded-lg border border-[#d9c9ad] p-4 transition hover:border-[#5a3825]/50 hover:shadow-sm"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-md bg-[#5a3825]/10">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5a3825" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </span>
            <div>
              <p className="text-sm font-medium text-[#2a1a10]">Interview Q&A</p>
              <p className="text-xs text-[#7a6553]">Generate likely interview questions</p>
            </div>
          </Link>
        </div>
      </div>

      {(data.coverLetters.length > 0 || data.qaSets.length > 0) && (
        <div className="rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-6">
          <p className="mb-4 font-mono text-xs uppercase tracking-wider text-[#7a6553]">
            Attached artifacts
          </p>
          {data.coverLetters.length > 0 && (
            <div className="mb-4">
              <p className="mb-2 text-xs font-medium text-[#2a1a10]">Cover letters</p>
              <div className="space-y-2">
                {data.coverLetters.map((cl) => (
                  <Link
                    key={cl.id}
                    href={`/cover-letters/${cl.id}`}
                    className="flex items-center justify-between rounded-lg border border-[#d9c9ad] px-3 py-2 text-sm text-[#2a1a10] hover:border-[#5a3825]/50"
                  >
                    <span>Cover letter</span>
                    <span className="font-mono text-xs text-[#7a6553]">
                      {new Date(cl.createdAt).toLocaleDateString()}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {data.qaSets.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-[#2a1a10]">Interview Q&A sets</p>
              <div className="space-y-2">
                {data.qaSets.map((qa) => (
                  <Link
                    key={qa.id}
                    href={`/interview-qa/${qa.id}`}
                    className="flex items-center justify-between rounded-lg border border-[#d9c9ad] px-3 py-2 text-sm text-[#2a1a10] hover:border-[#5a3825]/50"
                  >
                    <span>Q&A set</span>
                    <span className="font-mono text-xs text-[#7a6553]">
                      {new Date(qa.createdAt).toLocaleDateString()}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
