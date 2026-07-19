import { cn } from "@/lib/utils";
import { STATUS_LABELS, STATUS_COLORS } from "../constants";

interface ResumeStatusBadgeProps {
  status: string;
}

export function ResumeStatusBadge({ status }: ResumeStatusBadgeProps) {
  const label = STATUS_LABELS[status] ?? status;
  const colorClass = STATUS_COLORS[status] ?? "text-neutral-600 bg-neutral-50 border-neutral-200";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        colorClass,
      )}
    >
      {label}
    </span>
  );
}
