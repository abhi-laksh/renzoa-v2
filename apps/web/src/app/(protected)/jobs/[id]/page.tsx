import Link from "next/link";
import { JobDetailView } from "@/features/jobs/components/JobDetailView";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Job — Renzoa",
};

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8">
        <Link href="/jobs" className="text-sm hover:underline" style={{ color: "var(--muted)" }}>
          ← Back to Jobs
        </Link>
      </div>
      <JobDetailView jobId={id} />
    </div>
  );
}
