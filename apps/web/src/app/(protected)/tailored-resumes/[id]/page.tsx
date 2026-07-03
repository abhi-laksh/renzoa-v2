import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerTrpc } from "@/lib/trpc/server";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function TailoredResumeDetailPage({ params }: Props) {
  const { id } = await params;
  const trpc = await createServerTrpc();

  let tr;
  try {
    tr = await trpc.tailor.getTailored.query({ id });
  } catch {
    notFound();
  }

  const { json } = tr;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <Link href="/resumes" className="text-xs text-[#2a1a10]/50 hover:text-[#2a1a10]">
        ← Resumes
      </Link>

      <div className="mt-2 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {json.basics.name ? `${json.basics.name} — Tailored` : "Tailored Resume"}
          </h1>
          <p className="mt-0.5 text-sm capitalize text-[#2a1a10]/60">
            Strategy: {tr.strategy}
          </p>
        </div>
        <Link
          href={`/resumes/${tr.sourceResumeId}/tailor`}
          className="shrink-0 rounded-full border border-[#2a1a10]/15 px-4 py-2 text-sm text-[#2a1a10]/70 hover:bg-white/60"
        >
          Tailor again →
        </Link>
      </div>

      <div className="mt-6 space-y-6">
        <div className="rounded-3xl border border-white/70 bg-white/55 p-8 backdrop-blur">
          <h2 className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50">Basics</h2>
          <div className="mt-4 space-y-1 text-sm text-[#2a1a10]/80">
            <p className="text-base font-semibold">{json.basics.name}</p>
            {json.basics.headline && <p className="text-[#2a1a10]/60">{json.basics.headline}</p>}
            {json.basics.email && <p>{json.basics.email}</p>}
            {json.basics.phone && <p>{json.basics.phone}</p>}
            {json.basics.location && <p>{json.basics.location}</p>}
            {json.basics.summary && (
              <p className="mt-3 leading-relaxed text-[#2a1a10]/70">{json.basics.summary}</p>
            )}
          </div>
        </div>

        {json.work.length > 0 && (
          <div className="rounded-3xl border border-white/70 bg-white/55 p-8 backdrop-blur">
            <h2 className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50">Work</h2>
            <div className="mt-4 space-y-6">
              {json.work.map((w, i) => (
                <div key={i}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{w.title}</p>
                      <p className="text-xs text-[#2a1a10]/60">{w.company}</p>
                    </div>
                    <p className="shrink-0 text-xs text-[#2a1a10]/50">
                      {w.startDate} – {w.endDate ?? "Present"}
                    </p>
                  </div>
                  {w.description && (
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#2a1a10]/70">
                      {w.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {json.skills.length > 0 && (
          <div className="rounded-3xl border border-white/70 bg-white/55 p-8 backdrop-blur">
            <h2 className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50">Skills</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {json.skills.map((s, i) => (
                <span
                  key={i}
                  className="rounded-full border border-[#2a1a10]/10 bg-white/60 px-3 py-1 text-xs text-[#2a1a10]/70"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {json.education.length > 0 && (
          <div className="rounded-3xl border border-white/70 bg-white/55 p-8 backdrop-blur">
            <h2 className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50">Education</h2>
            <div className="mt-4 space-y-4">
              {json.education.map((e, i) => (
                <div key={i} className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">{e.institution}</p>
                    {e.area && <p className="text-xs text-[#2a1a10]/60">{e.studyType ? `${e.studyType}, ` : ""}{e.area}</p>}
                  </div>
                  <p className="shrink-0 text-xs text-[#2a1a10]/50">
                    {e.startDate} – {e.endDate ?? "Present"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
