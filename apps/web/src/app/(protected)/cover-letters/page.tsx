import Link from "next/link";
import { createServerTrpc } from "@/lib/trpc/server";
import { TINT } from "@/components/site/theme";

export const dynamic = "force-dynamic";

export default async function CoverLettersPage() {
  const trpc = await createServerTrpc();
  const letters = await trpc.coverLetter.list.query();

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Cover Letters</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/60">
            AI-generated cover letters tailored to each job.
          </p>
        </div>
      </div>

      <div className="mt-8">
        {letters.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#2a1a10]/20 bg-white/40 py-20 text-center">
            <div className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/45">No cover letters yet</div>
            <p className="mt-2 text-sm text-[#2a1a10]/60">
              Tailor a resume against a job to generate a cover letter automatically.
            </p>
            <Link
              href="/resumes"
              className="mt-6 rounded-full px-6 py-2.5 text-sm font-semibold text-[#f5ecdc] transition hover:translate-y-[-1px]"
              style={{ background: TINT }}
            >
              Go to resumes →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {letters.map((cl) => (
              <Link
                key={cl.id}
                href={`/cover-letters/${cl.id}`}
                className="flex items-center justify-between rounded-2xl border border-white/70 bg-white/55 px-5 py-4 shadow-sm backdrop-blur transition hover:bg-white/75"
              >
                <div>
                  <div className="text-sm font-semibold">Cover Letter</div>
                  <div className="mt-0.5 text-xs capitalize text-[#2a1a10]/55">{cl.tone} · {cl.strategy}</div>
                </div>
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-[#f5ecdc]"
                  style={{ background: TINT }}
                >
                  View →
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
