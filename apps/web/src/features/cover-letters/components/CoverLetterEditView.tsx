"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { CoverLetterEditor } from "./CoverLetterEditor";

export function CoverLetterEditView({ id }: { id: string }) {
  const { data: cl, isLoading, error } = trpc.coverLetter.get.useQuery({ id });

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-96 rounded-xl" style={{ background: "var(--border)" }} />
      </div>
    );
  }

  if (error || !cl) {
    return <p className="text-sm text-red-600">Cover letter not found.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold font-serif">Edit cover letter</h2>
        <Link
          href={`/cover-letters/${id}`}
          className="text-sm hover:underline"
          style={{ color: "var(--muted)" }}
        >
          ← View
        </Link>
      </div>
      <CoverLetterEditor id={id} initialBody={cl.body} />
    </div>
  );
}
