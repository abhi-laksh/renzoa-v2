import Link from "next/link";
import { CoverLetterEditView } from "@/features/cover-letters/components/CoverLetterEditView";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Edit Cover Letter — Renzoa",
};

export default async function CoverLetterEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8">
        <Link
          href={`/cover-letters/${id}`}
          className="text-sm hover:underline"
          style={{ color: "var(--muted)" }}
        >
          ← Back to cover letter
        </Link>
      </div>
      <CoverLetterEditView id={id} />
    </div>
  );
}
