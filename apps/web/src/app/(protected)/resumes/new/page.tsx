import Link from "next/link";
import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";
import { LinkedInUrlForm } from "@/features/linkedin-sync/components/LinkedInUrlForm";

export const dynamic = "force-dynamic";

export default function NewResumePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10 space-y-8">
      <div>
        <Link
          href="/resumes"
          className="font-mono text-[11px] uppercase tracking-widest text-[#2a1a10]/45 transition hover:text-[#2a1a10]/70"
        >
          ← Resumes
        </Link>
        <h1 className="mt-3 font-serif text-2xl tracking-tight text-[#2a1a10]">Add a resume</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">Upload a PDF or import from LinkedIn.</p>
      </div>

      <div className="rounded-2xl border border-[#d9c9ad] bg-[#fbf6ea] p-7 space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#2a1a10]/55">Upload PDF</h2>
        <ResumeUploader />
      </div>

      <div className="rounded-2xl border border-[#d9c9ad] bg-[#fbf6ea] p-7 space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#2a1a10]/55">Import from LinkedIn</h2>
        <p className="text-sm text-[#2a1a10]/70">
          Provide your public LinkedIn URL to automatically import your work history, education, and skills.
        </p>
        <LinkedInUrlForm />
      </div>
    </div>
  );
}
