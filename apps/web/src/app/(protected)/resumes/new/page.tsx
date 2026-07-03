import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";

export const dynamic = "force-dynamic";

export default function NewResumePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Add a resume</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Upload your existing PDF. We will extract and structure it automatically.
        </p>
      </div>
      <ResumeUploader />
    </div>
  );
}
