import Link from "next/link";
import { JobDetail } from "@/features/jobs/components/JobDetail";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: Props) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/jobs" className="text-sm text-[#7a6553] hover:text-[#2a1a10]">
          ← Jobs
        </Link>
        <span className="text-[#d9c9ad]">/</span>
        <span className="text-sm text-[#2a1a10]">Job detail</span>
      </div>
      <JobDetail jobId={id} />
    </div>
  );
}
