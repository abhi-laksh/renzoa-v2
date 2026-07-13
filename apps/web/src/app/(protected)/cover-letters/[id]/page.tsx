import Link from "next/link";
import { CoverLetterDetail } from "@/features/cover-letters/components/CoverLetterDetail";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function CoverLetterDetailPage({ params }: Props) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6">
        <Link href="/cover-letters" className="text-sm text-muted hover:text-fg transition">
          ← Cover letters
        </Link>
      </div>
      <CoverLetterDetail coverLetterId={id} />
    </div>
  );
}
