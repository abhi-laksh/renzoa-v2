import Link from "next/link";
import { TINT } from "@/components/site/theme";
import { ResumeList } from "@/features/resumes/components/ResumeList";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ uploaded?: string }>;
}

export default async function ResumesPage({ searchParams }: Props) {
  const { uploaded } = await searchParams;

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">Resumes</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/60">
            Your imported and uploaded resumes.
          </p>
        </div>
        <Link
          href="/resumes/new"
          className="rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90"
          style={{ background: TINT }}
        >
          + Add resume
        </Link>
      </div>

      {uploaded === "1" && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <strong>PDF uploaded.</strong> Your resume is being parsed — it will appear below once ready.
        </div>
      )}

      <ResumeList />
    </div>
  );
}
