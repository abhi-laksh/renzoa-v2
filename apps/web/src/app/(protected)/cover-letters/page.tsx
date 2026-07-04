export const dynamic = "force-dynamic";

export default function CoverLettersPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div>
        <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">Cover Letters</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          AI-tailored cover letters for each role you apply to.
        </p>
      </div>

      <div className="mt-10 rounded-xl border border-dashed border-[#d9c9ad] bg-[#fbf6ea]/60 py-16 text-center">
        <p className="font-serif text-xl italic text-[#2a1a10]">No cover letters yet.</p>
        <p className="mt-2 text-sm text-[#2a1a10]/60">
          Open a job and use &ldquo;Generate cover letter&rdquo; to create your first one.
        </p>
      </div>
    </div>
  );
}
