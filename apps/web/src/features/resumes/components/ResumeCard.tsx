import Link from "next/link";
import dayjs from "dayjs";

interface ResumeSummary {
  id: string;
  name: string | null;
  parseStatus: string | null;
  createdAt: number;
}

const STATUS_LABEL: Record<string, string> = {
  complete: "Parsed",
  partial: "Partial",
};

export function ResumeCard({ resume }: { resume: ResumeSummary }) {
  return (
    <Link
      href={`/resumes/${resume.id}`}
      className="flex flex-col gap-1 rounded-2xl border border-[#2a1a10]/10 bg-white/70 p-5 transition hover:border-[#5a3825]/30 hover:shadow-md"
    >
      <p className="font-semibold text-[#2a1a10]">{resume.name ?? "Untitled Resume"}</p>
      {resume.parseStatus && (
        <span className="w-fit rounded-full bg-[#5a3825]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#5a3825]">
          {STATUS_LABEL[resume.parseStatus] ?? resume.parseStatus}
        </span>
      )}
      <p className="mt-2 text-xs text-[#2a1a10]/40">
        {dayjs.unix(resume.createdAt).format("D MMM YYYY")}
      </p>
    </Link>
  );
}
