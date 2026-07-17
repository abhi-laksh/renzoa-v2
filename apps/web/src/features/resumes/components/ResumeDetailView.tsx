"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

interface Props {
  resumeId: string;
}

export function ResumeDetailView({ resumeId }: Props) {
  const { data: resume, isLoading, error } = trpc.resume.get.useQuery({ resumeId });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-[#2a1a10]/5" />
        <div className="h-40 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-red-50 p-6 text-sm text-red-700">
        Failed to load resume: {error.message}
      </div>
    );
  }

  if (!resume) return null;

  const data = resume.data;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#2a1a10]">
            {data?.basics?.name ?? resume.title ?? "Untitled Resume"}
          </h1>
          {data?.basics?.headline && (
            <p className="mt-1 text-sm text-[#2a1a10]/60">{data.basics.headline}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/resumes/${resumeId}/tailor`}
            className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-[#f5ecdc] shadow-sm transition hover:-translate-y-0.5"
            style={{ background: TINT }}
          >
            Tailor to job
          </Link>
        </div>
      </div>

      {data && (
        <div className="space-y-6 rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6 shadow-sm backdrop-blur-sm">
          {data.basics && (
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#2a1a10]/40">
                Basics
              </h2>
              <div className="grid gap-2 text-sm">
                {data.basics.email && <p className="text-[#2a1a10]/70">📧 {data.basics.email}</p>}
                {data.basics.phone && <p className="text-[#2a1a10]/70">📞 {data.basics.phone}</p>}
                {data.basics.location && <p className="text-[#2a1a10]/70">📍 {data.basics.location}</p>}
                {data.basics.summary && (
                  <p className="mt-2 text-[#2a1a10]/80 leading-relaxed">{data.basics.summary}</p>
                )}
              </div>
            </section>
          )}

          {data.work.length > 0 && (
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#2a1a10]/40">
                Experience
              </h2>
              <div className="space-y-4">
                {data.work.map((w, i) => (
                  <div key={i} className="border-l-2 border-[#2a1a10]/10 pl-4">
                    <p className="font-medium text-[#2a1a10]">{w.title}</p>
                    <p className="text-sm text-[#2a1a10]/60">
                      {w.company}
                      {w.startDate && ` · ${w.startDate}${w.endDate ? ` – ${w.endDate}` : " – Present"}`}
                    </p>
                    {w.description && (
                      <p className="mt-1 text-sm text-[#2a1a10]/70 leading-relaxed">{w.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.education.length > 0 && (
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#2a1a10]/40">
                Education
              </h2>
              <div className="space-y-3">
                {data.education.map((e, i) => (
                  <div key={i}>
                    <p className="font-medium text-[#2a1a10]">{e.institution}</p>
                    <p className="text-sm text-[#2a1a10]/60">
                      {[e.studyType, e.area].filter(Boolean).join(" in ")}
                      {e.startDate && ` · ${e.startDate}${e.endDate ? ` – ${e.endDate}` : ""}`}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.skills.length > 0 && (
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#2a1a10]/40">
                Skills
              </h2>
              <div className="flex flex-wrap gap-2">
                {data.skills.map((s, i) => (
                  <span
                    key={i}
                    className="rounded-full border border-[#2a1a10]/10 bg-white/60 px-3 py-1 text-xs text-[#2a1a10]/70"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {!data && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-700">
          This resume is still being parsed. Check back in a moment.
        </div>
      )}
    </div>
  );
}
