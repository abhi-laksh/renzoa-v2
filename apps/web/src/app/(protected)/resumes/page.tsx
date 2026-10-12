import Link from "next/link";
import { ResumesClient } from "@/features/resumes/components/ResumesClient";
import { TINT, HEAD } from "@/components/site/theme";

export const dynamic = "force-dynamic";

export default function ResumesPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className={`${HEAD} text-3xl`}>Your resumes</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/60">
            Upload a PDF or import from LinkedIn to get started.
          </p>
        </div>
        <Link
          href="/resumes/new"
          className="rounded-full px-5 py-2.5 text-sm font-semibold text-[#f5ecdc] transition hover:translate-y-[-1px]"
          style={{ background: TINT }}
        >
          + New resume
        </Link>
      </div>
      <ResumesClient />
    </div>
  );
}
