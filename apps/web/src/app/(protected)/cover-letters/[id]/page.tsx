import Link from "next/link";
import { CoverLetterDetail } from "@/features/cover-letters/components/CoverLetterDetail";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Cover Letter — Renzoa",
};

export default async function CoverLetterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8">
        <Link href="/cover-letters" className="text-sm hover:underline" style={{ color: "var(--muted)" }}>
          ← Back to Cover Letters
        </Link>
      </div>
      <CoverLetterDetail id={id} />
    </div>
  );
}
