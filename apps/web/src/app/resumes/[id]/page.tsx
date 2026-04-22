import { RootAppShell } from "@/components/layout/app-shell";
import { requireServerSession } from "@/lib/auth-server";
import { ResumeDetail } from "@/components/resume/resume-detail";

export const metadata = { title: "Resume — Renzoa" };

export default async function ResumeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireServerSession();
  const { id } = await params;

  return (
    <RootAppShell user={session.user}>
      <ResumeDetail id={id} />
    </RootAppShell>
  );
}
