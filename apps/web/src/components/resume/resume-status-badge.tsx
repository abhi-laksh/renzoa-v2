import { Badge } from "@mantine/core";
import type { ResumeStatus } from "@/api-services/resume/types";

const STATUS_CONFIG: Record<ResumeStatus, { color: string; label: string }> = {
  uploading: { color: "blue", label: "Uploading" },
  parsing: { color: "yellow", label: "Parsing" },
  parsed: { color: "green", label: "Ready" },
  failed: { color: "red", label: "Failed" },
};

export function ResumeStatusBadge({ status }: { status: ResumeStatus }) {
  const { color, label } = STATUS_CONFIG[status] ?? { color: "gray", label: status };
  return (
    <Badge color={color} variant="light" size="sm">
      {label}
    </Badge>
  );
}
