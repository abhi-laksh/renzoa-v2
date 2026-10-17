import Link from "next/link";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ResumeTailorPage({ params }: Props) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-6">
        <Link
          href={`/resumes/${id}/edit`}
          className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50 hover:text-[#2a1a10]"
        >
          ← Back to resume
        </Link>
      </div>
      <h1 className="font-serif text-3xl tracking-tight text-[#2a1a10]">Tailor your resume</h1>
      <p className="mt-2 text-sm text-[#2a1a10]/60">
        Paste a job description and pick a tailoring style. Takes ~30 seconds.
      </p>
      <div className="mt-8 rounded-2xl border border-[#2a1a10]/10 bg-white/50 p-6">
        <p className="text-sm text-[#2a1a10]/50">
          Tailor flow coming soon — add a job under{" "}
          <Link href="/jobs" className="underline">
            Jobs
          </Link>{" "}
          first.
        </p>
      </div>
    </main>
  );
}
