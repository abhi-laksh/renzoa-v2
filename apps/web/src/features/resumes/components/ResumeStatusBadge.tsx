import { cn } from "@/lib/utils";

type UploadStatus = "queued" | "processing" | "parsed" | "failed" | "failed_to_enqueue";

const STATUS_LABELS: Record<UploadStatus, string> = {
  queued: "Queued",
  processing: "Parsing…",
  parsed: "Ready",
  failed: "Failed",
  failed_to_enqueue: "Failed",
};

const STATUS_STYLES: Record<UploadStatus, string> = {
  queued: "bg-yellow-100 text-yellow-700",
  processing: "bg-blue-100 text-blue-700",
  parsed: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
  failed_to_enqueue: "bg-red-100 text-red-700",
};

interface ResumeStatusBadgeProps {
  status: string | null;
}

export function ResumeStatusBadge({ status }: ResumeStatusBadgeProps) {
  const s = (status ?? "queued") as UploadStatus;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        STATUS_STYLES[s] ?? "bg-border/60 text-muted",
      )}
    >
      {STATUS_LABELS[s] ?? status}
    </span>
  );
}
