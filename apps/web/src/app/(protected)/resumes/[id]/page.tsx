import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerTrpc } from "@/lib/trpc/server";
import { TINT } from "@/components/site/theme";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ResumeDetailPage({ params }: Props) {
  const { id } = await params;
  const trpc = await createServerTrpc();

  let resume;
  try {
    resume = await trpc.resume.get.query({ resumeId: id });
  } catch {
    notFound();
  }

  const basics = resume.json?.basics;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link href="/resumes" className="text-xs text-[#2a1a10]/50 hover:text-[#2a1a10]">
            ← Resumes
          </Link>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            {basics?.name ?? resume.title ?? "Untitled"}
          </h1>
          {basics?.headline && (
            <p className="mt-0.5 text-sm text-[#2a1a10]/60">{basics.headline}</p>
          )}
        </div>
        <div className="flex gap-2">
          <Link
            href={`/resumes/${id}/tailor`}
            className="rounded-full px-4 py-2 text-sm font-semibold text-[#f5ecdc] transition hover:translate-y-[-1px]"
            style={{ background: TINT }}
          >
            Tailor →
          </Link>
        </div>
      </div>

      {resume.json ? (
        <div className="space-y-6 rounded-3xl border border-white/70 bg-white/55 p-8 backdrop-blur">
          {/* Basics */}
          <section>
            <div className="flex flex-wrap gap-3 text-sm text-[#2a1a10]/60">
              {basics?.email && <span>✉ {basics.email}</span>}
              {basics?.phone && <span>☎ {basics.phone}</span>}
              {basics?.location && <span>📍 {basics.location}</span>}
            </div>
            {basics?.summary && (
              <p className="mt-4 text-sm leading-relaxed text-[#2a1a10]/80">{basics.summary}</p>
            )}
          </section>

          {/* Work */}
          {resume.json.work?.length > 0 && (
            <section>
              <h2 className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50">Experience</h2>
              <div className="mt-3 space-y-4">
                {resume.json.work.map((w, i) => (
                  <div key={i}>
                    <div className="flex items-baseline justify-between">
                      <span className="font-semibold">{w.title}</span>
                      <span className="ml-4 shrink-0 font-mono text-xs text-[#2a1a10]/45">
                        {w.startDate} – {w.endDate ?? "Present"}
                      </span>
                    </div>
                    <div className="text-sm text-[#2a1a10]/60">{w.company}</div>
                    {w.description && (
                      <p className="mt-1.5 text-sm leading-relaxed text-[#2a1a10]/75">{w.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Education */}
          {resume.json.education?.length > 0 && (
            <section>
              <h2 className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50">Education</h2>
              <div className="mt-3 space-y-3">
                {resume.json.education.map((e, i) => (
                  <div key={i}>
                    <div className="flex items-baseline justify-between">
                      <span className="font-semibold">{e.institution}</span>
                      <span className="ml-4 shrink-0 font-mono text-xs text-[#2a1a10]/45">
                        {e.startDate} – {e.endDate ?? "Present"}
                      </span>
                    </div>
                    {e.area && <div className="text-sm text-[#2a1a10]/60">{e.area}</div>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Skills */}
          {resume.json.skills?.length > 0 && (
            <section>
              <h2 className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/50">Skills</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {resume.json.skills.map((s, i) => (
                  <span
                    key={i}
                    className="rounded-md bg-[#5a3825]/10 px-2.5 py-1 text-xs font-medium"
                    style={{ color: TINT }}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
          Resume is still being parsed. Please check back shortly.
        </div>
      )}
    </div>
  );
}
