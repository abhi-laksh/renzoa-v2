import Link from "next/link";

export const dynamic = "force-dynamic";

export default function ResumesPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">Resumes</h1>
          <p className="mt-1 text-sm text-[#7a6553]">Upload your PDF to get started.</p>
        </div>
        <Link
          href="/resumes/new"
          className="rounded-lg bg-[#5a3825] px-4 py-2 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90"
        >
          + Upload resume
        </Link>
      </div>

      <ResumeListClient />
    </div>
  );
}

function ResumeListClient() {
  return (
    <div className="mt-8 rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-8 text-center">
      <p className="font-serif text-lg italic text-[#7a6553]">No resumes yet.</p>
      <p className="mt-2 text-sm text-[#7a6553]">
        Upload a PDF and Renzoa will parse it into a structured resume.
      </p>
      <Link
        href="/resumes/new"
        className="mt-4 inline-block rounded-lg bg-[#5a3825] px-5 py-2.5 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90"
      >
        Upload your first resume
      </Link>
    </div>
  );
}
