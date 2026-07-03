import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerTrpc } from "@/lib/trpc/server";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function CoverLetterDetailPage({ params }: Props) {
  const { id } = await params;
  const trpc = await createServerTrpc();

  let cl;
  try {
    cl = await trpc.coverLetter.get.query({ id });
  } catch {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <Link href="/cover-letters" className="text-xs text-[#2a1a10]/50 hover:text-[#2a1a10]">
        ← Cover Letters
      </Link>
      <div className="mt-2 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Cover Letter</h1>
          <p className="mt-0.5 text-sm capitalize text-[#2a1a10]/60">
            {cl.tone} · {cl.strategy}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-white/70 bg-white/55 p-8 backdrop-blur">
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-[#2a1a10]/80">
          {cl.body}
        </div>
      </div>
    </div>
  );
}
