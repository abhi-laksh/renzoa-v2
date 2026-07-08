import Link from "next/link";
import { CoverLetterEditor } from "@/features/cover-letters/components/CoverLetterEditor";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function CoverLetterEditPage({ params }: Props) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6">
        <Link
          href={`/cover-letters/${id}`}
          className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--fg)]"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back
        </Link>
        <h1 className="text-2xl font-semibold text-[var(--fg)]">Edit cover letter</h1>
      </div>
      <CoverLetterEditor id={id} />
    </div>
  );
}
