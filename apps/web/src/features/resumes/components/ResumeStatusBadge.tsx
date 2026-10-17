interface Props {
  status: "complete" | "partial" | null;
  uploadStatus?: string | null;
}

export function ResumeStatusBadge({ status, uploadStatus }: Props) {
  if (uploadStatus === "queued" || uploadStatus === "processing") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
        <span className="size-1.5 animate-pulse rounded-full bg-amber-500" />
        Parsing…
      </span>
    );
  }
  if (uploadStatus === "failed" || uploadStatus === "failed_to_enqueue") {
    return (
      <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
        Failed
      </span>
    );
  }
  if (status === "partial") {
    return (
      <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
        Partial
      </span>
    );
  }
  if (status === "complete") {
    return (
      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
        Ready
      </span>
    );
  }
  return null;
}
