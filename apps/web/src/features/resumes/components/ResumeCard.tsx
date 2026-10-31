import Link from "next/link";
import type { UploadStatus } from "../../../../api/src/features/upload/schema";
import { ResumeStatusBadge } from "./ResumeStatusBadge";

interface Props {
  id: string;
  name: string | null;
  title: string | null;
  parseStatus: "complete" | "partial" | null;
  uploadStatus?: UploadStatus | null;
  createdAt: number;
}

export function ResumeCard({ id, name, title, parseStatus, uploadStatus, createdAt }: Props) {
  const displayName = name ?? title ?? "Untitled Resume";
  const href = parseStatus ? `/resumes/${id}/edit` : `/resumes/${id}`;

  return (
    <Link
      href={href}
      className="group flex items-center justify-between rounded-2xl border border-neutral-200 bg-white px-5 py-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex flex-col gap-1">
        <span className="font-medium text-neutral-900 group-hover:text-[#5a3825]">
          {displayName}
        </span>
        <span className="text-xs text-neutral-400">
          {new Date(createdAt).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </span>
      </div>
      <ResumeStatusBadge status={uploadStatus ?? null} />
    </Link>
  );
}
