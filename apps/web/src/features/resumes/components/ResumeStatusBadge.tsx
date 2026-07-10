interface Props {
  status: "queued" | "processing" | "parsed" | "failed" | "failed_to_enqueue";
}

const LABELS: Record<Props["status"], string> = {
  queued: "Queued",
  processing: "Parsing…",
  parsed: "Ready",
  failed: "Failed",
  failed_to_enqueue: "Queue error",
};

const COLORS: Record<Props["status"], string> = {
  queued: "bg-amber-100 text-amber-800",
  processing: "bg-blue-100 text-blue-800",
  parsed: "bg-emerald-100 text-emerald-800",
  failed: "bg-red-100 text-red-800",
  failed_to_enqueue: "bg-red-100 text-red-800",
};

export function ResumeStatusBadge({ status }: Props) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${COLORS[status]}`}>
      {LABELS[status]}
    </span>
  );
}
