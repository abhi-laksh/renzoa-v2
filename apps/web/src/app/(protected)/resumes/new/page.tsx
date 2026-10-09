import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";

export const dynamic = "force-dynamic";

export default function NewResumePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#2a1a10]">Upload resume</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Upload a PDF — we'll parse it and make it tailorable.
        </p>
      </div>
      <ResumeUploader />
    </div>
  );
}
