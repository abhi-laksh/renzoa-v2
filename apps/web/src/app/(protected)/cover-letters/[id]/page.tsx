"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";
import { CoverLetterEditor } from "@/features/cover-letters/components/CoverLetterEditor";

export default function CoverLetterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: cl, isLoading, error } = trpc.coverLetter.get.useQuery({ id });

  if (isLoading) return <p className="text-sm text-[#2a1a10]/50">Loading…</p>;
  if (error) return <p className="text-sm text-red-600">{error.message}</p>;
  if (!cl) return null;

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/cover-letters" className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]">
          ← Cover Letters
        </Link>
        <span className="text-[#2a1a10]/20">·</span>
        <span className="font-mono text-xs uppercase tracking-widest text-[#5a3825]">{cl.tone}</span>
        <span className="text-[#2a1a10]/20">·</span>
        <span className="text-xs text-[#2a1a10]/40">{dayjs.unix(cl.createdAt).format("D MMM YYYY")}</span>
      </div>
      <CoverLetterEditor id={cl.id} initialBody={cl.body} />
    </div>
  );
}
