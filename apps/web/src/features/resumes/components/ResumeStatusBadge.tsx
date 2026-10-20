import type { UploadStatus } from "../../../../api/src/features/upload/schema";

interface Props {
  status: UploadStatus | "parsed" | "partial" | null | undefined;
}

const labels: Record<string, { text: string; classes: string }> = {
  queued: {
    text: "Queued",
    classes: "bg-amber-100 text-amber-800 border border-amber-200",
  },
  processing: {
    text: "Parsing…",
    classes: "bg-blue-100 text-blue-800 border border-blue-200",
  },
  parsed: {
    text: "Ready",
    classes: "bg-green-100 text-green-800 border border-green-200",
  },
  partial: {
    text: "Partial",
    classes: "bg-yellow-100 text-yellow-800 border border-yellow-200",
  },
  failed: {
    text: "Failed",
    classes: "bg-red-100 text-red-800 border border-red-200",
  },
  failed_to_enqueue: {
    text: "Error",
    classes: "bg-red-100 text-red-800 border border-red-200",
  },
};

export function ResumeStatusBadge({ status }: Props) {
  const config = status ? labels[status] : null;
  if (!config) return null;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${config.classes}`}>
      {config.text}
    </span>
  );
}
