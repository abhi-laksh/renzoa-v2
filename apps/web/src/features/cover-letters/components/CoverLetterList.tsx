"use client";

import { trpc } from "@/lib/trpc/client";
import { CoverLetterCard } from "./CoverLetterCard";
import Link from "next/link";

export function CoverLetterList() {
  const { data, isLoading } = trpc.coverLetter.list.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
        ))}
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[#2a1a10]/20 p-10 text-center">
        <p className="text-sm text-[#2a1a10]/50">No cover letters yet.</p>
        <Link
          href="/cover-letters/new"
          className="mt-3 inline-block rounded-full px-5 py-2 text-sm font-medium text-[#f5ecdc]"
          style={{ background: "#5a3825" }}
        >
          Generate your first
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((cl) => (
        <CoverLetterCard
          key={cl.id}
          id={cl.id}
          tone={cl.tone}
          strategy={cl.strategy}
          body={cl.body}
          createdAt={cl.createdAt}
        />
      ))}
    </div>
  );
}