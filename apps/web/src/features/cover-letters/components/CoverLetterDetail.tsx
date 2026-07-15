"use client";

import Link from "next/link";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";
import { TONE_LABELS } from "../constants";

export function CoverLetterDetail({ id }: { id: string }) {
  const { data: cl, isLoading, error } = trpc.coverLetter.get.useQuery({ id });

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-6 w-48 rounded" style={{ background: "var(--border)" }} />
        <div className="h-80 rounded-xl" style={{ background: "var(--border)" }} />
      </div>
    );
  }

  if (error || !cl) {
    return <p className="text-sm text-red-600">Cover letter not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "var(--muted)" }}>
            {TONE_LABELS[cl.tone] ?? cl.tone}
          </span>
          <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
            Generated {dayjs(cl.createdAt).format("MMM D, YYYY HH:mm")}
          </p>
        </div>
        <Link
          href={`/cover-letters/${id}/edit`}
          className="rounded-lg border px-3 py-1.5 text-xs font-medium transition hover:bg-black/5"
          style={{ borderColor: "var(--border)" }}
        >
          Edit
        </Link>
      </div>

      <pre
        className="rounded-xl border p-6 text-sm whitespace-pre-wrap font-sans overflow-auto"
        style={{
          borderColor: "var(--border)",
          background: "var(--surface)",
          color: "var(--fg)",
          maxHeight: "60rem",
        }}
      >
        {cl.body}
      </pre>

      <div className="flex gap-3 text-xs" style={{ color: "var(--muted)" }}>
        <Link href={`/resumes`} className="hover:underline">Resume →</Link>
        <Link href={`/jobs/${cl.jobId}`} className="hover:underline">Job →</Link>
      </div>
    </div>
  );
}
