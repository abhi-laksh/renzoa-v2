import Link from "next/link";
import { QaDetail } from "@/features/interview-qa/components/QaDetail";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function QaDetailPage({ params }: Props) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/interview-qa" className="text-sm text-[#7a6553] hover:text-[#2a1a10]">
          ← Interview Q&A
        </Link>
        <span className="text-[#d9c9ad]">/</span>
        <span className="text-sm text-[#2a1a10]">Q&A set</span>
      </div>
      <QaDetail id={id} />
    </div>
  );
}
