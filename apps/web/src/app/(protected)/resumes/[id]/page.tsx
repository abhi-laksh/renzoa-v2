"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { ResumeStatusBadge } from "@/features/resumes/components/ResumeStatusBadge";

export const dynamic = "force-dynamic";

export default function ResumeDetailPage() {
  const params = useParams<{ id: string }>();
  const { data: resume, isLoading, error } = trpc.resume.get.useQuery({ id: params.id });

  if (isLoading) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-neutral-100" />
          <div className="h-4 w-64 animate-pulse rounded bg-neutral-100" />
        </div>
      </main>
    );
  }

  if (error || !resume) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <p className="text-sm text-red-600">Resume not found.</p>
        <Link href="/resumes" className="mt-2 block text-sm text-neutral-500 hover:underline">
          ← Back to resumes
        </Link>
      </main>
    );
  }

  const name = resume.data?.basics?.name ?? resume.title ?? "Untitled resume";

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-6">
        <Link href="/resumes" className="text-sm text-neutral-500 hover:text-neutral-700">
          ← Back to resumes
        </Link>
      </div>

      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">{name}</h1>
          {resume.data?.basics?.headline && (
            <p className="mt-1 text-sm text-neutral-500">{resume.data.basics.headline}</p>
          )}
        </div>
        <ResumeStatusBadge status={resume.parseStatus} />
      </div>

      {resume.data && (
        <div className="space-y-6">
          {resume.data.basics?.summary && (
            <section>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-neutral-400">Summary</h2>
              <p className="text-sm text-neutral-700 leading-relaxed">{resume.data.basics.summary}</p>
            </section>
          )}

          {resume.data.work.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-neutral-400">Experience</h2>
              <div className="space-y-4">
                {resume.data.work.map((w, i) => (
                  <div key={i} className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <p className="font-medium text-neutral-900">{w.title}</p>
                        <p className="text-sm text-neutral-600">{w.company}</p>
                      </div>
                      <p className="shrink-0 font-mono text-xs text-neutral-400">
                        {[w.startDate, w.endDate].filter(Boolean).join(" – ")}
                      </p>
                    </div>
                    {w.description && (
                      <p className="mt-2 text-sm text-neutral-600 leading-relaxed">{w.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {resume.data.education.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-neutral-400">Education</h2>
              <div className="space-y-3">
                {resume.data.education.map((e, i) => (
                  <div key={i} className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                    <p className="font-medium text-neutral-900">{e.institution}</p>
                    {e.area && <p className="text-sm text-neutral-600">{[e.studyType, e.area].filter(Boolean).join(" · ")}</p>}
                    <p className="font-mono text-xs text-neutral-400">{[e.startDate, e.endDate].filter(Boolean).join(" – ")}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {resume.data.skills.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-neutral-400">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {resume.data.skills.map((s, i) => (
                  <span key={i} className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs text-neutral-700">
                    {s}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <div className="mt-8 flex gap-3">
        <Link
          href={`/resumes/${resume.id}/tailor`}
          className="rounded-full bg-[#5a3825] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#4a2e1e]"
        >
          Tailor for a job →
        </Link>
      </div>
    </main>
  );
}
