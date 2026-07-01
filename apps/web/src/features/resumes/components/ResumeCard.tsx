"use client";

import Link from "next/link";
import dayjs from "dayjs";
import { cn } from "@/lib/utils";

interface ResumeCardProps {
  id: string;
  title?: string | null;
  parseStatus?: string | null;
  uploadId?: string | null;
  createdAt: number;
}

const STATUS_LABELS: Record<string, string> = {
  queued: "Queued",
  processing: "Parsing…",
  parsed: "Parsed",
  complete: "Ready",
  partial: "Partial",
  failed: "Failed",
  failed_to_enqueue: "Failed",
};

const STATUS_COLORS: Record<string, string> = {
  queued: "bg-yellow-50 text-yellow-700 border-yellow-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  parsed: "bg-green-50 text-green-700 border-green-200",
  complete: "bg-green-50 text-green-700 border-green-200",
  partial: "bg-orange-50 text-orange-700 border-orange-200",
  failed: "bg-red-50 text-red-700 border-red-200",
  failed_to_enqueue: "bg-red-50 text-red-700 border-red-200",
};

export function ResumeCard({ id, title, parseStatus, createdAt }: ResumeCardProps) {
  const status = parseStatus ?? "complete";
  return (
    <Link
      href={`/resumes/${id}`}
      className="group flex items-center justify-between gap-4 rounded-2xl border border-[#2a1a10]/10 bg-white/60 px-5 py-4 shadow-sm transition hover:border-[#5a3825]/30 hover:shadow-md"
    >
      <div className="flex flex-col gap-1">
        <h3 className="font-medium text-[#2a1a10] group-hover:text-[#5a3825]">
          {title ?? "Untitled Resume"}
        </h3>
        <p className="font-mono text-xs text-[#2a1a10]/45">
          {dayjs(createdAt).format("MMM D, YYYY")}
        </p>
      </div>
      <span
        className={cn(
          "shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium",
          STATUS_COLORS[status] ?? STATUS_COLORS.complete,
        )}
      >
        {STATUS_LABELS[status] ?? status}
      </span>
    </Link>
  );
}
