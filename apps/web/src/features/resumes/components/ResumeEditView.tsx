"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";

interface Props {
  resumeId: string;
}

export function ResumeEditView({ resumeId }: Props) {
  const { data, isLoading, error } = trpc.resume.get.useQuery({ resumeId });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-white/50" />
        <div className="h-64 animate-pulse rounded-xl bg-white/50" />
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-700">Failed to load resume: {error.message}</p>;
  }

  if (!data) return null;

  const { basics, work, education, skills } = data.data;

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl tracking-tight text-[#2a1a10]">{basics.name}</h1>
          {basics.headline && (
            <p className="mt-1 text-[#2a1a10]/60">{basics.headline}</p>
          )}
        </div>
        <Link
          href={`/resumes/${resumeId}/tailor`}
          className="shrink-0 rounded-full bg-[#5a3825] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#5a3825]/85"
        >
          Tailor for a job →
        </Link>
      </div>

      <div className="mt-8 space-y-6">
        {basics.summary && (
          <section>
            <h2 className="mb-2 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50">
              Summary
            </h2>
            <p className="text-sm text-[#2a1a10]/80 leading-relaxed">{basics.summary}</p>
          </section>
        )}

        {work.length > 0 && (
          <section>
            <h2 className="mb-3 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50">
              Experience
            </h2>
            <div className="space-y-4">
              {work.map((w, i) => (
                <div key={i} className="rounded-xl border border-[#2a1a10]/10 bg-white/50 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-[#2a1a10]">{w.title}</p>
                      <p className="text-sm text-[#2a1a10]/60">{w.company}</p>
                    </div>
                    <p className="shrink-0 font-mono text-xs text-[#2a1a10]/40">
                      {w.startDate} – {w.endDate ?? "Present"}
                    </p>
                  </div>
                  {w.description && (
                    <p className="mt-2 text-sm text-[#2a1a10]/70 leading-relaxed whitespace-pre-line">
                      {w.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section>
            <h2 className="mb-3 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50">
              Education
            </h2>
            <div className="space-y-3">
              {education.map((e, i) => (
                <div key={i} className="rounded-xl border border-[#2a1a10]/10 bg-white/50 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-[#2a1a10]">{e.institution}</p>
                      {e.area && (
                        <p className="text-sm text-[#2a1a10]/60">
                          {e.studyType ? `${e.studyType} · ` : ""}{e.area}
                        </p>
                      )}
                    </div>
                    <p className="shrink-0 font-mono text-xs text-[#2a1a10]/40">
                      {e.startDate} – {e.endDate ?? "Present"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {skills.length > 0 && (
          <section>
            <h2 className="mb-3 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50">
              Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-[#5a3825]/20 bg-[#5a3825]/5 px-3 py-1 text-xs text-[#5a3825]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
