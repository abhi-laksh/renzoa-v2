"use client";

import { cn } from "@/lib/utils";

type Status = string | null;

const STATUS_LABELS: Record<string, string> = {
  queued: "Queued",
  processing: "Parsing…",
  parsed: "Ready",
  failed: "Failed",
  failed_to_enqueue: "Failed",
};

const STATUS_COLORS: Record<string, string> = {
  queued: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  parsed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  failed_to_enqueue: "bg-red-100 text-red-800",
};

export function ResumeStatusBadge({ status }: { status: Status }) {
  if (!status) return null;
  const label = STATUS_LABELS[status] ?? status;
  const color = STATUS_COLORS[status] ?? "bg-neutral-100 text-neutral-700";
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", color)}>
      {label}
    </span>
  );
}
