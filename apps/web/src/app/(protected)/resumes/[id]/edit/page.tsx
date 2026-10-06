import Link from "next/link";

export const dynamic = "force-dynamic";

export default function ResumeEditPage({ params }: { params: { id: string } }) {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8">
        <Link href="/resumes" className="text-sm text-neutral-500 hover:text-neutral-900 transition">
          ← Back to resumes
        </Link>
      </div>
      <h1 className="text-2xl font-semibold text-neutral-900">Resume editor</h1>
      <p className="mt-2 text-sm text-neutral-500">Resume ID: {params.id}</p>
      <div className="mt-8 rounded-xl border border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-500">
        Editor coming soon — resume parsed successfully!
      </div>
    </main>
  );
}
