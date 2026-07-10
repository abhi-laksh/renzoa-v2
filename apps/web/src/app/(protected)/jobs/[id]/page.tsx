import Link from "next/link";
import { JobDetailView } from "@/features/jobs/components/JobDetailView";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: Props) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <Link href="/jobs" className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]">
          ← Jobs
        </Link>
      </div>
      <JobDetailView jobId={id} />
    </div>
  );
}
