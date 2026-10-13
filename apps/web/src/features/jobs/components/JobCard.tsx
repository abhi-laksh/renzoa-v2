import Link from "next/link";

interface JobCardProps {
  id: string;
  title: string;
  company: string;
  url: string | null;
  createdAt: number;
}

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function JobCard({ id, title, company, url, createdAt }: JobCardProps) {
  return (
    <Link
      href={`/jobs/${id}`}
      className="block rounded-xl border border-neutral-200 bg-white px-5 py-4 hover:border-neutral-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-medium text-neutral-900 line-clamp-1">{title}</p>
          <p className="mt-0.5 text-sm text-neutral-500">{company}</p>
        </div>
        <span className="shrink-0 text-xs text-neutral-400">{formatDate(createdAt)}</span>
      </div>
      {url && (
        <span className="mt-2 block truncate text-xs text-neutral-400">{url}</span>
      )}
    </Link>
  );
}
