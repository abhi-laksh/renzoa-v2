import { ResumeUploadForm } from "@/features/resumes/components/ResumeUploadForm";

export const dynamic = "force-dynamic";

export default function NewResumePage() {
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">Upload resume</h1>
        <p className="mt-1 text-sm text-[#7a6553]">
          Upload a PDF and Renzoa will parse it into a structured resume you can tailor.
        </p>
      </div>
      <ResumeUploadForm />
    </div>
  );
}
