import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerTrpc } from "@/lib/trpc/server";
import { TINT } from "@/components/site/theme";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: Props) {
  const { id } = await params;
  const trpc = await createServerTrpc();

  let job;
  try {
    job = await trpc.jobs.get.query({ jobId: id });
  } catch {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <Link href="/jobs" className="text-xs text-[#2a1a10]/50 hover:text-[#2a1a10]">
        ← Jobs
      </Link>

      <div className="mt-2 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{job.title}</h1>
          <p className="mt-0.5 text-sm text-[#2a1a10]/60">{job.company}</p>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block font-mono text-xs text-[#5a3825]/70 underline underline-offset-2 hover:text-[#5a3825]"
            >
              {job.url}
            </a>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          <Link
            href={`/resumes/new`}
            className="rounded-full border border-[#2a1a10]/15 px-4 py-2 text-sm text-[#2a1a10]/70 hover:bg-white/60"
          >
            + Resume
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-white/70 bg-white/55 p-8 backdrop-blur">
        <h2 className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50">Job description</h2>
        <div className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#2a1a10]/80">
          {job.jdText}
        </div>
      </div>

      {(job.tailoredResumes?.length > 0) && (
        <div className="mt-6">
          <h2 className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50">Tailored resumes</h2>
          <div className="mt-3 space-y-2">
            {job.tailoredResumes.map((r) => (
              <Link
                key={r.id}
                href={`/tailored-resumes/${r.id}`}
                className="flex items-center justify-between rounded-xl border border-white/70 bg-white/55 px-4 py-3 hover:bg-white/75"
              >
                <span className="text-sm font-medium">Tailored resume</span>
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-[#f5ecdc]"
                  style={{ background: TINT }}
                >
                  View →
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
