"use client";

import Link from "next/link";
import type { inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "../../../../../api/src/trpc/router";

type CoverLetterItem = inferRouterOutputs<AppRouter>["coverLetter"]["list"][number];

interface Props {
  letter: CoverLetterItem;
}

const TONE_LABEL: Record<string, string> = {
  professional: "Professional",
  enthusiastic: "Enthusiastic",
  concise: "Concise",
};

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function CoverLetterCard({ letter }: Props) {
  const preview = letter.body.slice(0, 120).trim();

  return (
    <Link
      href={`/cover-letters/${letter.id}`}
      className="block rounded-xl border border-[#d9c9ad] bg-[#fbf6ea] p-5 transition hover:border-[#5a3825]/40 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[#2a1a10]">
            {TONE_LABEL[letter.tone] ?? letter.tone} cover letter
          </p>
          <p className="mt-0.5 text-xs text-[#2a1a10]/50">{formatDate(letter.createdAt)}</p>
        </div>
      </div>
      {preview && (
        <p className="mt-2 line-clamp-2 text-xs text-[#2a1a10]/55 leading-relaxed">
          {preview}{preview.length < letter.body.length ? "…" : ""}
        </p>
      )}
    </Link>
  );
}
