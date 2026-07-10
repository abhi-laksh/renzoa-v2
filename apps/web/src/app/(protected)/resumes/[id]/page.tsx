import Link from "next/link";
import { ResumeDetail } from "@/features/resumes/components/ResumeDetail";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ResumeDetailPage({ params }: Props) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <Link href="/resumes" className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]">
          ← Resumes
        </Link>
      </div>
      <ResumeDetail resumeId={id} />
    </div>
  );
}
