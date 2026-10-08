import Link from "next/link";
import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";

export const dynamic = "force-dynamic";

export default function NewResumePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <div className="mb-6">
        <Link href="/resumes" className="text-sm text-muted hover:text-fg">
          ← Resumes
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-fg">Add a resume</h1>
        <p className="mt-1 text-sm text-muted">
          Upload a PDF and we will parse it into a structured resume you can tailor.
        </p>
      </div>
      <ResumeUploader />
    </div>
  );
}
