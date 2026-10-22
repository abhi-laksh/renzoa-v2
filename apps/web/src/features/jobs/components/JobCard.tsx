import Link from "next/link";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

interface Props {
  id: string;
  title: string;
  company: string;
  url?: string | null;
  createdAt: number;
}

export function JobCard({ id, title, company, url, createdAt }: Props) {
  return (
    <Link
      href={`/jobs/${id}`}
      className="block rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-5 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-[#2a1a10]">{title}</h3>
          <p className="mt-0.5 text-sm text-[#2a1a10]/60">{company}</p>
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="mt-1 inline-block text-xs text-[#5a3825] underline underline-offset-2 opacity-70 hover:opacity-100"
            >
              View posting ↗
            </a>
          )}
        </div>
        <span className="shrink-0 text-xs text-[#2a1a10]/40">
          {dayjs(createdAt).fromNow()}
        </span>
      </div>
    </Link>
  );
}