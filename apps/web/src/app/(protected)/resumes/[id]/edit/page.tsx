import Link from "next/link";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ResumeEditPage({ params }: Props) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <Link href={`/resumes/${id}`} className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]">
          ← Resume
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-[#2a1a10]">Edit resume</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Resume editing with autosave is coming soon.
        </p>
      </div>
    </div>
  );
}
