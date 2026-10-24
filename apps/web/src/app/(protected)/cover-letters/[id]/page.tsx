"use client";

import Link from "next/link";
import { use } from "react";
import { trpc } from "@/lib/trpc/client";
import { CoverLetterEditor } from "@/features/cover-letters/components/CoverLetterEditor";

interface Props {
  params: Promise<{ id: string }>;
}

export default function CoverLetterDetailPage({ params }: Props) {
  const { id } = use(params);
  const { data: cl, isLoading, error } = trpc.coverLetter.get.useQuery({ id });

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-6">
        <Link href="/cover-letters" className="text-sm text-neutral-500 hover:text-neutral-700">
          ← Back to cover letters
        </Link>
      </div>
      <h1 className="mb-6 text-2xl font-semibold text-neutral-900">Cover letter</h1>
      {isLoading && <div className="h-64 animate-pulse rounded-xl bg-neutral-100" />}
      {error && <p className="text-sm text-red-500">Cover letter not found.</p>}
      {cl && <CoverLetterEditor coverLetter={cl} />}
    </main>
  );
}
