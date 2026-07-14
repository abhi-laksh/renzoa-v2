"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import dayjs from "dayjs";

function ResumeCard({ resume }: {
  resume: {
    id: string;
    title: string | null;
    parseStatus: "complete" | "partial" | null;
    createdAt: number;
  };
}) {
  const label = resume.title ?? "Untitled resume";
  return (
    <Link
      href={`/resumes/${resume.id}`}
      className="flex items-start justify-between rounded-2xl border border-[#d9c9ad] bg-white/70 p-5 transition hover:bg-white hover:shadow-sm"
    >
      <div className="min-w-0">
        <div className="truncate font-medium text-[#2a1a10]">{label}</div>
        <div className="mt-1 font-mono text-[11px] uppercase tracking-widest text-[#7a6553]">
          {dayjs(resume.createdAt).format("MMM D, YYYY")}
        </div>
      </div>
      {resume.parseStatus && (
        <span
          className="ml-4 shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest"
          style={
            resume.parseStatus === "complete"
              ? { background: "rgb(187 247 208)", color: "rgb(22 101 52)" }
              : { background: "rgb(254 243 199)", color: "rgb(133 77 14)" }
          }
        >
          {resume.parseStatus}
        </span>
      )}
    </Link>
  );
}

export default function ResumesPage() {
  const { data: resumes, isLoading } = trpc.resume.list.useQuery();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#2a1a10]">Resumes</h1>
          <p className="mt-1 text-sm text-[#7a6553]">Upload a PDF or import from LinkedIn.</p>
        </div>
        <Link
          href="/resumes/new"
          className="rounded-full px-5 py-2.5 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90"
          style={{ background: TINT }}
        >
          + New resume
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {isLoading && (
          <>
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#e9dcc1]" />
            ))}
          </>
        )}

        {!isLoading && (!resumes || resumes.length === 0) && (
          <div className="rounded-2xl border border-dashed border-[#d9c9ad] bg-white/40 py-16 text-center">
            <div className="font-mono text-xs uppercase tracking-widest text-[#7a6553]">No resumes yet</div>
            <p className="mt-2 text-sm text-[#7a6553]">Upload a PDF to get started.</p>
            <Link
              href="/resumes/new"
              className="mt-5 inline-block rounded-full px-5 py-2.5 text-sm font-semibold text-[#fdf8ec]"
              style={{ background: TINT }}
            >
              Upload PDF
            </Link>
          </div>
        )}

        {resumes?.map((r) => <ResumeCard key={r.id} resume={r} />)}
      </div>
    </div>
  );
}
