import { cn } from "@/lib/utils";

export type ResumeStatus = "queued" | "processing" | "parsed" | "failed" | "partial";

const STATUS_STYLES: Record<ResumeStatus, { label: string; className: string; dot: string }> = {
  queued: {
    label: "Queued",
    className: "bg-[#2a1a10]/5 text-[#2a1a10]/70 ring-[#2a1a10]/15",
    dot: "bg-[#2a1a10]/40",
  },
  processing: {
    label: "Processing",
    className: "bg-[#c89a6a]/15 text-[#5a3825] ring-[#c89a6a]/40",
    dot: "bg-[#c89a6a] animate-pulse",
  },
  parsed: {
    label: "Parsed",
    className: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
    dot: "bg-emerald-600",
  },
  partial: {
    label: "Partial",
    className: "bg-amber-50 text-amber-800 ring-amber-600/25",
    dot: "bg-amber-500",
  },
  failed: {
    label: "Failed",
    className: "bg-red-50 text-red-800 ring-red-600/20",
    dot: "bg-red-600",
  },
};

interface ResumeStatusBadgeProps {
  status: ResumeStatus;
  className?: string;
}

export function ResumeStatusBadge({ status, className }: ResumeStatusBadgeProps) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        style.className,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} aria-hidden="true" />
      {style.label}
    </span>
  );
}
