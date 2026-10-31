import type { UploadStatus } from "../../../../api/src/features/upload/schema";

const LABELS: Record<UploadStatus, string> = {
  queued: "Queued",
  processing: "Parsing…",
  parsed: "Ready",
  failed: "Failed",
  failed_to_enqueue: "Error",
};

const STYLES: Record<UploadStatus, string> = {
  queued: "bg-amber-100 text-amber-800",
  processing: "bg-blue-100 text-blue-800",
  parsed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  failed_to_enqueue: "bg-red-100 text-red-800",
};

interface Props {
  status: UploadStatus | null;
}

export function ResumeStatusBadge({ status }: Props) {
  if (!status) return null;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  );
}
