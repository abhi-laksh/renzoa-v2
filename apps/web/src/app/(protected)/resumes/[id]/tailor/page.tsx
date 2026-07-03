import Link from "next/link";
import { createServerTrpc } from "@/lib/trpc/server";
import { TailorForm } from "@/features/resumes/components/TailorForm";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function TailorResumePage({ params }: Props) {
  const { id } = await params;
  const trpc = await createServerTrpc();
  const jobs = await trpc.jobs.list.query({ limit: 50 });

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <Link href={`/resumes/${id}`} className="text-xs text-[#2a1a10]/50 hover:text-[#2a1a10]">
        ← Back to resume
      </Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Tailor resume</h1>
      <p className="mt-1 text-sm text-[#2a1a10]/60">
        Pick a job and strategy to generate a tailored version of this resume.
      </p>

      {jobs.items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-[#2a1a10]/20 bg-white/40 p-10 text-center">
          <p className="text-sm text-[#2a1a10]/60">You need to add a job first before tailoring.</p>
          <Link
            href="/jobs/new"
            className="mt-4 inline-block rounded-full border border-[#2a1a10]/20 px-4 py-2 text-sm text-[#2a1a10]/70 hover:bg-white"
          >
            Add a job →
          </Link>
        </div>
      ) : (
        <div className="mt-8">
          <TailorForm resumeId={id} jobs={jobs.items} />
        </div>
      )}
    </div>
  );
}
