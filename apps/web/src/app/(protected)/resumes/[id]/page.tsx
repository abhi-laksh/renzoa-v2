"use client";

import { use } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

export default function ResumeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: resume, isLoading, isError } = trpc.resume.get.useQuery({ resumeId: id });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[#2a1a10]/10" />
        <div className="mt-4 h-64 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
      </div>
    );
  }

  if (isError || !resume) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-sm text-red-600">Resume not found.</p>
        <Link href="/resumes" className="mt-2 inline-block text-sm text-[#5a3825] underline">
          ← Back to resumes
        </Link>
      </div>
    );
  }

  const basics = resume.data?.basics;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6">
        <Link href="/resumes" className="text-sm text-[#2a1a10]/60 hover:text-[#2a1a10]">
          ← Back to resumes
        </Link>
      </div>

      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-8 shadow-sm">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#2a1a10]">
            {resume.title ?? basics?.name ?? "Untitled Resume"}
          </h1>
          {basics?.headline && (
            <p className="mt-1 text-base text-[#2a1a10]/70">{basics.headline}</p>
          )}
          <p className="mt-2 font-mono text-xs text-[#2a1a10]/40">
            Added {dayjs(resume.createdAt).format("MMM D, YYYY")}
          </p>
        </div>

        {basics && (
          <div className="mb-6 grid grid-cols-2 gap-4 rounded-xl bg-[#f5ecdc]/50 p-4 text-sm">
            {basics.email && (
              <div>
                <p className="text-xs font-medium text-[#2a1a10]/50">Email</p>
                <p className="text-[#2a1a10]">{basics.email}</p>
              </div>
            )}
            {basics.phone && (
              <div>
                <p className="text-xs font-medium text-[#2a1a10]/50">Phone</p>
                <p className="text-[#2a1a10]">{basics.phone}</p>
              </div>
            )}
            {basics.location && (
              <div>
                <p className="text-xs font-medium text-[#2a1a10]/50">Location</p>
                <p className="text-[#2a1a10]">{basics.location}</p>
              </div>
            )}
          </div>
        )}

        {resume.data?.skills && resume.data.skills.length > 0 && (
          <div className="mb-6">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#2a1a10]/50">
              Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {resume.data.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-[#5a3825]/10 px-2.5 py-0.5 text-xs font-medium text-[#5a3825]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {resume.data?.work && resume.data.work.length > 0 && (
          <div className="mb-6">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#2a1a10]/50">
              Work Experience
            </h2>
            <div className="space-y-4">
              {resume.data.work.map((entry, i) => (
                <div key={i} className="border-l-2 border-[#5a3825]/20 pl-4">
                  <p className="font-medium text-[#2a1a10]">{entry.title}</p>
                  <p className="text-sm text-[#2a1a10]/70">{entry.company}</p>
                  <p className="font-mono text-xs text-[#2a1a10]/45">
                    {entry.startDate} — {entry.endDate ?? "Present"}
                  </p>
                  {entry.description && (
                    <p className="mt-1.5 text-sm text-[#2a1a10]/70 leading-relaxed">
                      {entry.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={`/jobs`}
            className="rounded-full px-5 py-2.5 text-sm font-semibold text-[#f5ecdc] shadow-sm transition hover:opacity-90"
            style={{ background: TINT }}
          >
            Tailor to a job →
          </Link>
        </div>
      </div>
    </div>
  );
}
