"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { CoverLetterDetail } from "@/features/cover-letters/components/CoverLetterDetail";

export default function CoverLetterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: coverLetter, isLoading, error } = trpc.coverLetter.get.useQuery({ id });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-8">
        <div className="space-y-4">
          <div className="h-8 w-1/3 animate-pulse rounded bg-border/40" />
          <div className="h-64 animate-pulse rounded bg-border/40" />
        </div>
      </div>
    );
  }

  if (error || !coverLetter) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-8">
        <p className="text-sm text-red-600">{error?.message ?? "Cover letter not found."}</p>
        <Link href="/cover-letters" className="mt-3 inline-block text-sm text-muted hover:text-fg">
          ← Back to cover letters
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-6">
        <Link href="/cover-letters" className="text-sm text-muted hover:text-fg">
          ← Cover Letters
        </Link>
      </div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-fg">Cover Letter</h1>
      </div>
      <CoverLetterDetail coverLetter={coverLetter} />
    </div>
  );
}
