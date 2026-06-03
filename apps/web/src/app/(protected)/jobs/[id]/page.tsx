import { JobDetailView } from "@/features/jobs/components/JobDetailView";

export const dynamic = "force-dynamic";

interface JobDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <JobDetailView jobId={id} />
    </main>
  );
}
