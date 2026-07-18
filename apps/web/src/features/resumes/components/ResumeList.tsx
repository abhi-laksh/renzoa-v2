"use client";

import { trpc } from "@/lib/trpc/client";
import { ResumeCard } from "./ResumeCard";

export function ResumeList() {
  const { data, isLoading, error } = trpc.resume.list.useQuery();

  if (isLoading) return <p className="text-sm text-[#2a1a10]/50">Loading…</p>;
  if (error) return <p className="text-sm text-red-600">{error.message}</p>;
  if (!data?.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[#2a1a10]/20 p-12 text-center">
        <p className="text-[#2a1a10]/50">No resumes yet. Upload a PDF to get started.</p>
      </div>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {data.map((r) => (
        <ResumeCard key={r.id} resume={r} />
      ))}
    </div>
  );
}
