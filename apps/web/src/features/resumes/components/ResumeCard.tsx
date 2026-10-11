import dayjs from "dayjs";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ResumeStatusBadge, type ResumeStatus } from "./ResumeStatusBadge";

export interface ResumeCardData {
  id: string;
  name: string | null;
  title: string | null;
  parseStatus: "complete" | "partial" | null;
  createdAt: number;
}

interface ResumeCardProps {
  resume: ResumeCardData;
  className?: string;
}

function toBadgeStatus(parseStatus: ResumeCardData["parseStatus"]): ResumeStatus | null {
  if (parseStatus === "complete") return "parsed";
  if (parseStatus === "partial") return "partial";
  return null;
}

export function ResumeCard({ resume, className }: ResumeCardProps) {
  const displayName = resume.title || resume.name || "Untitled resume";
  const badgeStatus = toBadgeStatus(resume.parseStatus);

  return (
    <Link
      href={`/resumes/${resume.id}`}
      className={cn(
        "group flex flex-col gap-4 rounded-xl border border-[#5a3825]/15 bg-[#fbf6ea] p-5 transition hover:-translate-y-0.5 hover:border-[#5a3825]/35 hover:shadow-[0_20px_40px_-25px_rgba(90,56,37,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5a3825]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-serif text-lg tracking-tight text-[#2a1a10] group-hover:text-[#5a3825]">
            {displayName}
          </h3>
          {resume.title && resume.name && (
            <p className="mt-0.5 truncate text-sm text-[#2a1a10]/60">{resume.name}</p>
          )}
        </div>
        {badgeStatus && <ResumeStatusBadge status={badgeStatus} className="shrink-0" />}
      </div>
      <p className="text-xs text-[#2a1a10]/55">
        Created {dayjs(resume.createdAt).format("MMM D, YYYY")}
      </p>
    </Link>
  );
}
