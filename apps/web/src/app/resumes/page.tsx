import { RootAppShell } from "@/components/layout/app-shell";
import { requireServerSession } from "@/lib/auth-server";
import { ResumeList } from "@/components/resume/resume-list";

export const metadata = { title: "My Resumes — Renzoa" };

export default async function ResumesPage() {
  const session = await requireServerSession();

  return (
    <RootAppShell user={session.user}>
      <ResumeList />
    </RootAppShell>
  );
}
