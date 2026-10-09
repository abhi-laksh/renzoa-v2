export const dynamic = "force-dynamic";

export default function CoverLettersPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#2a1a10]">Cover Letters</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          AI-generated cover letters tailored to specific jobs.
        </p>
      </div>
      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 px-8 py-14 text-center">
        <div className="text-4xl mb-3">✉️</div>
        <h3 className="font-semibold text-[#2a1a10]">No cover letters yet</h3>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Tailor a resume to a job to generate a cover letter.
        </p>
      </div>
    </div>
  );
}
