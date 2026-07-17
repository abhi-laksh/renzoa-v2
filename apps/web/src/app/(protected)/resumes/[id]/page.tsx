import Link from "next/link";
import { TINT } from "@/components/site/theme";
import { ResumeDetailView } from "@/features/resumes/components/ResumeDetailView";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ResumeDetailPage({ params }: Props) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-6 flex items-center gap-2 text-sm text-[#2a1a10]/50">
        <Link href="/resumes" className="hover:text-[#2a1a10] transition-colors">Resumes</Link>
        <span>/</span>
        <span className="text-[#2a1a10]">Detail</span>
      </div>

      <ResumeDetailView resumeId={id} />
    </div>
  );
}
