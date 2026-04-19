import { requireServerSession } from "@/lib/auth-server";
import { RootAppShell } from "@/components/layout/app-shell";
import { ResumeUploadClient } from "./resume-upload-client";

export default async function UploadResumePage() {
  const session = await requireServerSession();

  return (
    <RootAppShell user={session.user}>
      <ResumeUploadClient />
    </RootAppShell>
  );
}
