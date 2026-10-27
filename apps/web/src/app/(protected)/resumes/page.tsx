export const dynamic = "force-dynamic";

export const metadata = {
  title: "Resumes — Renzoa",
};

export default function ResumesPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-[var(--fg)]">Resumes</h1>
      </div>
      <div className="rounded-xl border border-dashed border-[var(--border)] px-8 py-16 text-center">
        <p className="text-sm text-[var(--muted)]">
          Upload a PDF resume to get started.
        </p>
        <p className="mt-2 text-xs text-[var(--muted)]">
          Resume upload and parsing coming soon.
        </p>
      </div>
    </div>
  );
}
