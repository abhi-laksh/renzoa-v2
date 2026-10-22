import Link from "next/link";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

interface Props {
  id: string;
  tone: string;
  strategy: string;
  body: string;
  createdAt: number;
}

export function CoverLetterCard({ id, tone, body, createdAt }: Props) {
  const preview = body.slice(0, 120).trimEnd();

  return (
    <Link
      href={`/cover-letters/${id}`}
      className="block rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-5 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#5a3825]/10 px-2.5 py-0.5 text-xs font-medium capitalize text-[#5a3825]">
              {tone}
            </span>
            <span className="text-xs text-[#2a1a10]/40">{dayjs(createdAt).fromNow()}</span>
          </div>
          <p className="mt-2 truncate text-sm text-[#2a1a10]/70">{preview}…</p>
        </div>
      </div>
    </Link>
  );
}