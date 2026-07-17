import Link from "next/link";
import { JobDetailView } from "@/features/jobs/components/JobDetailView";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: Props) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex items-center gap-2 text-sm text-[#2a1a10]/50">
        <Link href="/jobs" className="hover:text-[#2a1a10] transition-colors">Jobs</Link>
        <span>/</span>
        <span className="text-[#2a1a10]">Detail</span>
      </div>

      <JobDetailView jobId={id} />
    </div>
  );
}
