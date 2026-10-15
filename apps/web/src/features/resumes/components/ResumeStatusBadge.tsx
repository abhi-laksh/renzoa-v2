type UploadStatus = "queued" | "processing" | "parsed" | "failed" | "failed_to_enqueue";

const CONFIG: Record<UploadStatus, { label: string; className: string }> = {
  queued: {
    label: "Queued",
    className: "bg-yellow-100 text-yellow-800",
  },
  processing: {
    label: "Parsing…",
    className: "bg-blue-100 text-blue-800",
  },
  parsed: {
    label: "Ready",
    className: "bg-green-100 text-green-800",
  },
  failed: {
    label: "Failed",
    className: "bg-red-100 text-red-800",
  },
  failed_to_enqueue: {
    label: "Error",
    className: "bg-red-100 text-red-800",
  },
};

export function ResumeStatusBadge({ status }: { status: UploadStatus | null }) {
  if (!status) return null;
  const { label, className } = CONFIG[status] ?? CONFIG.failed;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}
