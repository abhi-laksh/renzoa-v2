"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";

export default function CoverLetterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: cl, isLoading } = trpc.coverLetter.get.useQuery({ id });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="h-60 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
      </div>
    );
  }

  if (!cl) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-sm text-[#2a1a10]/50">Cover letter not found.</p>
        <Link href="/cover-letters" className="mt-3 block text-sm text-[#5a3825] underline">
          Back to cover letters
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6">
        <Link href="/cover-letters" className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]">
          ← Back to cover letters
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-[#5a3825]/10 px-3 py-1 text-xs font-medium capitalize text-[#5a3825]">
            {cl.tone}
          </span>
          <span className="text-xs text-[#2a1a10]/40">
            Generated {dayjs(cl.createdAt).format("MMM D, YYYY [at] h:mm A")}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/70 p-7 shadow-sm">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#2a1a10]">
          {cl.body}
        </pre>
      </div>

      <div className="mt-5 flex gap-3">
        <button
          onClick={() => navigator.clipboard?.writeText(cl.body)}
          className="rounded-full border border-[#5a3825]/30 px-5 py-2 text-sm font-medium text-[#5a3825] transition-colors hover:bg-[#5a3825]/5"
        >
          Copy to clipboard
        </button>
        <Link
          href="/cover-letters/new"
          className="rounded-full border border-[#2a1a10]/15 px-5 py-2 text-sm font-medium text-[#2a1a10]/60 transition-colors hover:text-[#2a1a10]"
        >
          Generate another
        </Link>
      </div>
    </div>
  );
}