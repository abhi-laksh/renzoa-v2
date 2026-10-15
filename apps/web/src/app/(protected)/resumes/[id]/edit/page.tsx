import Link from "next/link";

export const dynamic = "force-dynamic";

export default function ResumeEditPage({ params }: { params: { id: string } }) {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8">
        <Link
          href="/resumes"
          className="text-sm text-neutral-500 hover:text-neutral-800"
        >
          ← Back to resumes
        </Link>
        <h1 className="mt-4 text-2xl font-semibold text-neutral-900">
          Edit resume
        </h1>
        <p className="mt-1 font-mono text-xs text-neutral-400">{params.id}</p>
      </div>
      <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-16 text-center">
        <p className="text-sm text-neutral-500">Resume editor coming soon</p>
      </div>
    </main>
  );
}
