"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

export function ResumeList() {
  const { data, isPending, error } = trpc.resume.list.useQuery();

  if (isPending) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
        Failed to load resumes: {error.message}
      </p>
    );
  }

  if (!data?.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[#2a1a10]/15 py-16 text-center">
        <p className="text-sm text-[#2a1a10]/50">No resumes yet.</p>
        <Link
          href="/resumes/new"
          className="mt-4 inline-block rounded-full px-4 py-2 text-sm font-medium text-[#f5ecdc] transition hover:opacity-90"
          style={{ background: TINT }}
        >
          Upload your first resume
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {data.map((resume) => (
        <li key={resume.id}>
          <Link
            href={`/resumes/${resume.id}`}
            className="flex items-start justify-between rounded-2xl border border-[#2a1a10]/10 bg-white/60 px-5 py-4 transition hover:border-[#5a3825]/30 hover:bg-white/80"
          >
            <div>
              <p className="font-semibold text-[#2a1a10]">
                {resume.title ?? "Resume"}
              </p>
              <p className="mt-0.5 text-xs text-[#2a1a10]/50">
                {resume.parseStatus === "complete"
                  ? "Parsed"
                  : resume.parseStatus === "partial"
                  ? "Partially parsed"
                  : "Pending parse"}
              </p>
            </div>
            <time
              dateTime={new Date(resume.createdAt).toISOString()}
              className="shrink-0 text-xs text-[#2a1a10]/40"
            >
              {new Date(resume.createdAt).toLocaleDateString()}
            </time>
          </Link>
        </li>
      ))}
    </ul>
  );
}
