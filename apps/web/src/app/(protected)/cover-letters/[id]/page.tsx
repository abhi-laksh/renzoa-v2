import Link from "next/link";
import { CoverLetterView } from "@/features/cover-letters/components/CoverLetterView";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function CoverLetterDetailPage({ params }: Props) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/cover-letters" className="text-sm text-[#7a6553] hover:text-[#2a1a10]">
          ← Cover letters
        </Link>
        <span className="text-[#d9c9ad]">/</span>
        <span className="text-sm text-[#2a1a10]">Detail</span>
      </div>
      <CoverLetterView id={id} />
    </div>
  );
}
