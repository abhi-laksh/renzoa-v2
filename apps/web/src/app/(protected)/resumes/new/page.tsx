import Link from "next/link";
import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";

export const dynamic = "force-dynamic";

export default function NewResumePage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8">
        <Link
          href="/resumes"
          className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50 hover:text-[#2a1a10]"
        >
          ← Back to resumes
        </Link>
      </div>
      <h1 className="font-serif text-3xl tracking-tight text-[#2a1a10]">Upload a resume</h1>
      <p className="mt-2 text-sm text-[#2a1a10]/60">
        Drop a PDF. We'll parse it and have it ready for tailoring in ~30 seconds.
      </p>
      <div className="mt-8">
        <ResumeUploader />
      </div>
    </main>
  );
}
