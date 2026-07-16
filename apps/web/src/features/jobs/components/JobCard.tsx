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
      className="group block rounded-xl border border-[--border] bg-[--surface] p-5 transition hover:border-[--primary]/40 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate font-semibold text-[--fg] group-hover:text-[--primary]">
            {title}
          </p>
          <p className="mt-0.5 text-sm text-[--muted]">{company}</p>
        </div>
        <time
          dateTime={new Date(createdAt).toISOString()}
          className="shrink-0 text-xs text-[--muted]"
        >
          {dayjs(createdAt).format("MMM D, YYYY")}
        </time>
      </div>
      {url && (
        <p className="mt-2 truncate text-xs text-[--accent]">{url}</p>
      )}
    </Link>
  );
}
