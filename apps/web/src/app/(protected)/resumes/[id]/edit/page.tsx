import { ResumeEditor } from "@/features/resumes/components/ResumeEditor";
import { sampleResume } from "@/features/resumes/lib/types";

export const dynamic = "force-dynamic";

export default async function ResumeEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // TODO: fetch via tRPC `resume.get` once api ships. Falling back to sample for now.
  const resume = { ...sampleResume, id };
  return <ResumeEditor initial={resume} />;
}
