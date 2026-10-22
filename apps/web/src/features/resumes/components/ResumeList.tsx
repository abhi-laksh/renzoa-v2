"use client";

import Link from "next/link";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { trpc } from "@/lib/trpc/client";

dayjs.extend(relativeTime);

export function ResumeList() {
  const { data: resumes, isLoading } = trpc.resume.list.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
        ))}
      </div>
    );
  }

  if (!resumes?.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[#2a1a10]/20 p-10 text-center">
        <p className="text-sm text-[#2a1a10]/50">No resumes yet. Upload a PDF to get started.</p>
        <Link
          href="/upload"
          className="mt-3 inline-block rounded-full px-5 py-2 text-sm font-medium text-[#f5ecdc]"
          style={{ background: "#5a3825" }}
        >
          Upload PDF
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {resumes.map((r) => (
        <div
          key={r.id}
          className="flex items-center justify-between rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-5 shadow-sm"
        >
          <div>
            <p className="font-medium text-[#2a1a10]">Resume {r.id.slice(0, 8)}</p>
            <p className="mt-0.5 text-xs text-[#2a1a10]/40">
              {r.parseStatus ?? "processing"} · updated {dayjs(r.updatedAt).fromNow()}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/jobs`}
              className="rounded-full border border-[#5a3825]/30 px-4 py-1.5 text-xs font-medium text-[#5a3825] transition-colors hover:bg-[#5a3825]/5"
            >
              Tailor →
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}