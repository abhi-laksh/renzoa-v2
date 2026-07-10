import Link from "next/link";
import { TINT } from "@/components/site/theme";
import { ResumeList } from "@/features/resumes/components/ResumeList";

export const dynamic = "force-dynamic";

export default function ResumesPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-[#2a1a10]">Resumes</h1>
        <Link
          href="/resumes/new"
          className="rounded-full px-4 py-2 text-sm font-medium text-[#f5ecdc] transition hover:opacity-90"
          style={{ background: TINT }}
        >
          + Upload
        </Link>
      </div>
      <ResumeList />
    </div>
  );
}
