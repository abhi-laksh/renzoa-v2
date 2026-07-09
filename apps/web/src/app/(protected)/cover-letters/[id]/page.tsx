"use client";

import { use } from "react";
import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import dayjs from "dayjs";

export default function CoverLetterDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: cl, isLoading, error } = trpc.coverLetter.get.useQuery({ id });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[#e9dcc1]" />
        <div className="mt-8 h-96 animate-pulse rounded-xl bg-[#e9dcc1]" />
      </div>
    );
  }

  if (error || !cl) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error?.message ?? "Cover letter not found"}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/cover-letters" className="font-mono text-xs text-[#7a6553] hover:text-[#5a3825]">
            ← Cover letters
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-semibold capitalize text-[#2a1a10]">
            {cl.tone} cover letter
          </h1>
          <p className="mt-1 font-mono text-xs text-[#7a6553]">
            {dayjs(cl.createdAt).format("MMM D, YYYY")} · Strategy: {cl.strategy}
          </p>
        </div>
        <Link
          href={`/cover-letters/${id}/edit`}
          className="shrink-0 rounded-lg border border-[#d9c9ad] px-3 py-1.5 text-sm font-medium text-[#2a1a10] transition hover:bg-[#e9dcc1]"
        >
          Edit
        </Link>
      </div>

      <div className="mt-8 rounded-2xl border border-[#d9c9ad] bg-[#fdf8ec] p-8">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#2a1a10]">
          {cl.body}
        </pre>
      </div>
    </div>
  );
}
