"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { TINT, HEAD } from "@/components/site/theme";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  complete: { label: "Parsed", className: "bg-emerald-100 text-emerald-700" },
  partial: { label: "Partial", className: "bg-amber-100 text-amber-700" },
};

export function ResumesClient() {
  const { data: resumes, isLoading, error } = trpc.resume.list.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-2xl bg-white/55 border border-[#2a1a10]/10"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Failed to load resumes. {error.message}
      </div>
    );
  }

  if (!resumes || resumes.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-[#2a1a10]/20 bg-white/35 p-12 text-center">
        <div className="text-4xl">📄</div>
        <h3 className={`${HEAD} mt-4 text-xl`}>No resumes yet</h3>
        <p className="mt-2 text-sm text-[#2a1a10]/60">
          Upload a PDF to get started.
        </p>
        <Link
          href="/resumes/new"
          className="mt-6 inline-block rounded-full px-5 py-2.5 text-sm font-semibold text-[#f5ecdc]"
          style={{ background: TINT }}
        >
          Upload your first resume
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {resumes.map((resume) => {
        const status = resume.parseStatus ? STATUS_LABELS[resume.parseStatus] : null;
        return (
          <div
            key={resume.id}
            className="flex items-center justify-between rounded-2xl border border-[#2a1a10]/10 bg-white/55 p-5"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate font-semibold">
                  {resume.name ?? "Untitled resume"}
                </h3>
                {status && (
                  <span
                    className={cn(
                      "shrink-0 rounded-md px-2 py-0.5 text-xs font-medium",
                      status.className,
                    )}
                  >
                    {status.label}
                  </span>
                )}
              </div>
              <p className="mt-0.5 font-mono text-xs text-[#2a1a10]/40">
                {dayjs(resume.createdAt).fromNow()}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
