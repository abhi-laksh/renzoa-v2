import Link from "next/link";
import { GenerateCoverLetterForm } from "@/features/cover-letters/components/GenerateCoverLetterForm";

export const dynamic = "force-dynamic";

export default function NewCoverLetterPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10 space-y-8">
      <div>
        <Link
          href="/cover-letters"
          className="font-mono text-[11px] uppercase tracking-widest text-[#2a1a10]/45 transition hover:text-[#2a1a10]/70"
        >
          ← Cover Letters
        </Link>
        <h1 className="mt-3 font-serif text-2xl tracking-tight text-[#2a1a10]">
          Generate a cover letter
        </h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Pick a resume and job — we’ll tailor a letter for you.
        </p>
      </div>

      <div className="rounded-2xl border border-[#d9c9ad] bg-[#fbf6ea] p-7">
        <GenerateCoverLetterForm />
      </div>
    </div>
  );
}
