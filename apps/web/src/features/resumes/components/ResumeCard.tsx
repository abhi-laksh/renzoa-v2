"use client";

import Link from "next/link";
import { ResumeStatusBadge } from "./ResumeStatusBadge";
import { useResumeStatus } from "@/hooks/useResumeStatus";

interface ResumeCardProps {
  id: string;
  uploadId: string | null;
  parseStatus: "complete" | "partial" | null;
  title: string | null;
  createdAt: number;
}

function LiveStatusBadge({ uploadId, parseStatus }: { uploadId: string | null; parseStatus: "complete" | "partial" | null }) {
  const { data } = useResumeStatus(parseStatus ? null : uploadId);
  const status = data?.uploadStatus ?? (parseStatus ? "parsed" : null);
  return <ResumeStatusBadge status={status as any} />;
}

export function ResumeCard({ id, uploadId, parseStatus, title, createdAt }: ResumeCardProps) {
  const date = new Date(createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const isParsed = !!parseStatus;

  return (
    <div className="group flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-4 transition hover:border-neutral-300 hover:shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-lg">
          📄
        </div>
        <div>
          <p className="text-sm font-medium text-neutral-900">
            {title ?? "Untitled resume"}
          </p>
          <p className="text-xs text-neutral-500">{date}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <LiveStatusBadge uploadId={uploadId} parseStatus={parseStatus} />
        {isParsed ? (
          <Link
            href={`/resumes/${id}/edit`}
            className="rounded-full bg-neutral-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-neutral-700"
          >
            Open
          </Link>
        ) : null}
      </div>
    </div>
  );
}
