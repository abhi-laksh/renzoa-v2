import { Suspense } from "react";
import Link from "next/link";
import { GenerateCoverLetterForm } from "@/features/cover-letters/components/GenerateCoverLetterForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "New Cover Letter — Renzoa",
};

export default function NewCoverLetterPage() {
  return (
    <div className="mx-auto max-w-xl px-6 py-10">
      <div className="mb-8">
        <Link href="/cover-letters" className="text-sm hover:underline" style={{ color: "var(--muted)" }}>
          ← Back to Cover Letters
        </Link>
        <h1 className="mt-3 text-2xl font-semibold font-serif">Generate a cover letter</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
          Pick a resume and a saved job to generate a tailored cover letter.
        </p>
      </div>
      <div
        className="rounded-xl border p-6"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <Suspense fallback={<p className="text-sm" style={{ color: "var(--muted)" }}>Loading…</p>}>
          <GenerateCoverLetterForm />
        </Suspense>
      </div>
    </div>
  );
}
