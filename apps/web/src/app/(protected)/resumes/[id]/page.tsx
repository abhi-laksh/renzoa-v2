"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import dayjs from "dayjs";

export default function ResumeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: resume, isLoading } = trpc.resume.get.useQuery({ id });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-[#e9dcc1]" />
        ))}
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="mx-auto max-w-3xl text-center py-16">
        <div className="text-lg font-medium text-[#2a1a10]">Resume not found</div>
        <Link href="/resumes" className="mt-4 inline-block text-sm text-[#7a6553] underline">
          Back to resumes
        </Link>
      </div>
    );
  }

  const basics = resume.data?.basics;

  return (
    <div className="mx-auto max-w-3xl">
      {/* breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-[#7a6553]">
        <Link href="/resumes" className="hover:text-[#2a1a10]">Resumes</Link>
        <span>/</span>
        <span className="truncate text-[#2a1a10]">{basics?.name ?? resume.id}</span>
      </div>

      {/* header */}
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#2a1a10]">
            {basics?.name ?? "Untitled resume"}
          </h1>
          {basics?.headline && (
            <p className="mt-1 text-sm text-[#7a6553]">{basics.headline}</p>
          )}
          <div className="mt-2 font-mono text-[11px] uppercase tracking-widest text-[#7a6553]">
            {dayjs(resume.createdAt).format("MMM D, YYYY")}
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/resumes/${id}/tailor`}
            className="rounded-full px-4 py-2 text-sm font-medium text-[#7a6553] border border-[#d9c9ad] hover:bg-[#e9dcc1] transition"
          >
            Tailor
          </Link>
          <Link
            href={`/cover-letters`}
            className="rounded-full px-4 py-2 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90"
            style={{ background: TINT }}
          >
            Cover letter
          </Link>
        </div>
      </div>

      {/* basics contact info */}
      {basics && (
        <div className="mt-6 rounded-2xl border border-[#d9c9ad] bg-white/70 p-5">
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553] mb-3">Contact</div>
          <div className="grid gap-1 text-sm text-[#2a1a10]">
            {basics.email && <div>{basics.email}</div>}
            {basics.phone && <div>{basics.phone}</div>}
            {basics.location && <div>{basics.location}</div>}
          </div>
          {basics.summary && (
            <p className="mt-4 text-sm text-[#7a6553] leading-relaxed">{basics.summary}</p>
          )}
        </div>
      )}

      {/* work */}
      {resume.data?.work && resume.data.work.length > 0 && (
        <div className="mt-4">
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553] mb-3">Experience</div>
          <div className="space-y-3">
            {resume.data.work.map((w, i) => (
              <div key={i} className="rounded-xl border border-[#d9c9ad] bg-white/60 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium text-[#2a1a10]">{w.title}</div>
                    <div className="text-sm text-[#7a6553]">{w.company}</div>
                  </div>
                  <div className="text-right font-mono text-[11px] text-[#7a6553]">
                    {w.startDate}{w.endDate ? ` – ${w.endDate}` : ""}
                  </div>
                </div>
                {w.description && (
                  <p className="mt-2 text-sm text-[#7a6553] leading-relaxed">{w.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* education */}
      {resume.data?.education && resume.data.education.length > 0 && (
        <div className="mt-4">
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553] mb-3">Education</div>
          <div className="space-y-3">
            {resume.data.education.map((e, i) => (
              <div key={i} className="rounded-xl border border-[#d9c9ad] bg-white/60 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium text-[#2a1a10]">{e.institution}</div>
                    {e.area && <div className="text-sm text-[#7a6553]">{e.studyType ? `${e.studyType} in ${e.area}` : e.area}</div>}
                  </div>
                  <div className="font-mono text-[11px] text-[#7a6553]">
                    {e.startDate}{e.endDate ? ` – ${e.endDate}` : ""}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* skills */}
      {resume.data?.skills && resume.data.skills.length > 0 && (
        <div className="mt-4">
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553] mb-3">Skills</div>
          <div className="flex flex-wrap gap-2">
            {resume.data.skills.map((s, i) => (
              <span
                key={i}
                className="rounded-md bg-[#5a3825]/10 px-2.5 py-1 text-xs font-medium"
                style={{ color: TINT }}
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
