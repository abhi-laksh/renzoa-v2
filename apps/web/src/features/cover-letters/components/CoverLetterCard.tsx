import Link from "next/link";
import dayjs from "dayjs";
import type { CoverLetter } from "../../../../../api/src/features/cover-letter/schema";
import { TONE_LABELS } from "../constants";

export function CoverLetterCard({ cl }: { cl: CoverLetter }) {
  const date = dayjs(cl.createdAt).format("MMM D, YYYY");

  return (
    <Link
      href={`/cover-letters/${cl.id}`}
      className="block rounded-xl border p-5 transition hover:shadow-md"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "var(--muted)" }}>
          {TONE_LABELS[cl.tone] ?? cl.tone}
        </span>
        <span className="text-xs" style={{ color: "var(--muted)" }}>
          {date}
        </span>
      </div>
      <p className="text-sm line-clamp-3" style={{ color: "var(--fg)" }}>
        {cl.body}
      </p>
    </Link>
  );
}
