import { requireServerSession } from "@/lib/auth-server";
import { RootAppShell } from "@/components/layout/app-shell";
import { ResumeListClient } from "./resume-list-client";

export default async function ResumesPage() {
  const session = await requireServerSession();

  return (
    <RootAppShell user={session.user}>
      <ResumeListClient />
    </RootAppShell>
  );
}
