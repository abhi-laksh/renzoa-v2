import Link from "next/link";
import dayjs from "dayjs";

interface JobCardProps {
  id: string;
  title: string;
  company: string;
  url: string | null;
  createdAt: number;
}

export function JobCard({ id, title, company, url, createdAt }: JobCardProps) {
  return (
    <Link
      href={`/jobs/${id}`}
      className="group flex flex-col gap-2 rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-5 transition hover:border-[#5a3825]/40 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-medium text-[#2a1a10] group-hover:text-[#5a3825]">{title}</p>
          <p className="mt-0.5 text-sm text-[#7a6553]">{company}</p>
        </div>
        <span className="shrink-0 text-xs text-[#7a6553]/70">
          {dayjs(createdAt).format("MMM D, YYYY")}
        </span>
      </div>
      {url && (
        <p className="truncate text-xs text-[#c89a6a]">{url}</p>
      )}
    </Link>
  );
}
