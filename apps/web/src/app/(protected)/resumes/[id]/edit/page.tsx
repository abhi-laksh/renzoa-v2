import Link from "next/link";
import { ResumeEditView } from "@/features/resumes/components/ResumeEditView";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ResumeEditPage({ params }: Props) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-6">
        <Link
          href="/resumes"
          className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50 hover:text-[#2a1a10]"
        >
          ← Back to resumes
        </Link>
      </div>
      <ResumeEditView resumeId={id} />
    </main>
  );
}
