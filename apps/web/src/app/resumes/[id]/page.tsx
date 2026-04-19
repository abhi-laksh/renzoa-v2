import { requireServerSession } from "@/lib/auth-server";
import { RootAppShell } from "@/components/layout/app-shell";
import { ResumeDetailClient } from "./resume-detail-client";

export default async function ResumeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireServerSession();
  const { id } = await params;

  return (
    <RootAppShell user={session.user}>
      <ResumeDetailClient resumeId={id} />
    </RootAppShell>
  );
}
