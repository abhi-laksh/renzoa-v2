"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import { cn } from "@/lib/utils";

function statusLabel(s: "complete" | "partial" | null) {
  if (s === "complete") return { text: "Ready", cls: "bg-emerald-100 text-emerald-700" };
  if (s === "partial") return { text: "Partial", cls: "bg-amber-100 text-amber-700" };
  return { text: "Parsing…", cls: "bg-neutral-100 text-neutral-500" };
}

export function ResumeList() {
  const { data: resumes, isLoading, error } = trpc.resume.list.useQuery();

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-red-600">Failed to load resumes: {error.message}</p>
    );
  }

  if (!resumes?.length) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-[#2a1a10]/20 py-16 text-center">
        <div className="grid size-12 place-items-center rounded-xl bg-[#2a1a10]/5">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-[#2a1a10]/30">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
        </div>
        <div>
          <p className="font-medium text-[#2a1a10]">No resumes yet</p>
          <p className="mt-1 text-sm text-[#2a1a10]/50">Upload a PDF to get started.</p>
        </div>
        <Link
          href="/resumes/new"
          className="rounded-full px-4 py-2 text-sm font-semibold text-[#f5ecdc] shadow-sm transition hover:-translate-y-0.5"
          style={{ background: TINT }}
        >
          Upload resume
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {resumes.map((r) => {
        const badge = statusLabel(r.parseStatus);
        return (
          <Link
            key={r.id}
            href={`/resumes/${r.id}`}
            className="group relative flex flex-col gap-3 rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-5 shadow-sm backdrop-blur-sm transition hover:border-[#2a1a10]/20 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="grid size-9 shrink-0 place-items-center rounded-lg" style={{ background: `${TINT}15` }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={TINT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", badge.cls)}>
                {badge.text}
              </span>
            </div>
            <div className="flex-1">
              <p className="line-clamp-2 font-medium text-[#2a1a10]">
                {r.title ?? "Untitled Resume"}
              </p>
              <p className="mt-1 text-xs text-[#2a1a10]/40">
                {new Date(r.createdAt).toLocaleDateString()}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
