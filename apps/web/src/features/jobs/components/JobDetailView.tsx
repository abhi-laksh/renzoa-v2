"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

interface Props {
  jobId: string;
}

export function JobDetailView({ jobId }: Props) {
  const router = useRouter();
  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId });
  const deleteMut = trpc.jobs.delete.useMutation({
    onSuccess() {
      router.push("/jobs");
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-[#2a1a10]/5" />
        <div className="h-60 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-red-50 p-6 text-sm text-red-700">
        Failed to load job: {error.message}
      </div>
    );
  }

  if (!job) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#2a1a10]">
            {job.title}
          </h1>
          <p className="mt-1 text-sm text-[#2a1a10]/60">
            {job.company}
            {job.url && (
              <>
                {" · "}
                <a
                  href={job.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-[#5a3825] transition-colors"
                >
                  View posting
                </a>
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (confirm("Delete this job?")) deleteMut.mutate({ jobId });
          }}
          disabled={deleteMut.isPending}
          className="rounded-full border border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 transition"
        >
          {deleteMut.isPending ? "Deleting…" : "Delete"}
        </button>
      </div>

      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6 shadow-sm">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#2a1a10]/40">
          Job Description
        </h2>
        <p className="whitespace-pre-wrap text-sm text-[#2a1a10]/80 leading-relaxed">
          {job.jdText}
        </p>
      </div>

      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6 shadow-sm">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-[#2a1a10]/40">
          Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/resumes?tailorJobId=${job.id}`}
            className="flex items-center gap-2 rounded-full border border-[#2a1a10]/15 px-4 py-2 text-sm text-[#2a1a10]/70 hover:border-[#5a3825]/40 hover:text-[#5a3825] transition"
          >
            Tailor a resume →
          </Link>
        </div>
      </div>
    </div>
  );
}
