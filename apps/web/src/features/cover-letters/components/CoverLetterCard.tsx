import Link from "next/link";
import dayjs from "dayjs";
import type { CoverLetter } from "../../../../../../api/src/features/cover-letter/schema";

export function CoverLetterCard({ cl }: { cl: CoverLetter }) {
  return (
    <Link
      href={`/cover-letters/${cl.id}`}
      className="flex flex-col gap-1 rounded-2xl border border-[#2a1a10]/10 bg-white/70 p-5 transition hover:border-[#5a3825]/30 hover:shadow-md"
    >
      <p className="text-xs font-mono uppercase tracking-widest text-[#5a3825]">{cl.tone}</p>
      <p className="mt-1 line-clamp-3 text-sm text-[#2a1a10]/80">{cl.body.slice(0, 160)}…</p>
      <p className="mt-2 text-xs text-[#2a1a10]/40">
        {dayjs.unix(cl.createdAt).format("D MMM YYYY")}
      </p>
    </Link>
  );
}
