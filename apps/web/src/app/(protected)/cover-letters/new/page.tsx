import Link from "next/link";
import { CoverLetterPromptForm } from "@/features/cover-letters/components/CoverLetterPromptForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "New Cover Letter — Renzoa" };

export default function NewCoverLetterPage() {
  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <Link href="/cover-letters" className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]">
          ← Cover Letters
        </Link>
        <h1 className="mt-3 font-serif text-3xl tracking-tight text-[#2a1a10]">
          Generate a cover letter
        </h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Pick a resume and job, choose a tone, and let the AI do the rest.
        </p>
      </div>
      <CoverLetterPromptForm />
    </div>
  );
}
