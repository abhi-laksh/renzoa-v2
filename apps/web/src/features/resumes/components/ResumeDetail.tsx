"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

interface Props {
  resumeId: string;
}

export function ResumeDetail({ resumeId }: Props) {
  const router = useRouter();
  const utils = trpc.useUtils();
  const { data: resume, isPending, error } = trpc.resume.get.useQuery({ resumeId });

  const deleteResume = trpc.resume.delete.useMutation({
    onSuccess() {
      utils.resume.list.invalidate();
      router.push("/resumes");
    },
  });

  if (isPending) {
    return <div className="h-48 animate-pulse rounded-2xl bg-[#2a1a10]/5" />;
  }

  if (error || !resume) {
    return (
      <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
        {error?.message ?? "Resume not found"}
      </p>
    );
  }

  const basics = resume.json?.basics;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-[#2a1a10]">
              {basics?.name ?? resume.title ?? "Resume"}
            </h2>
            {basics?.headline && (
              <p className="mt-0.5 text-sm text-[#2a1a10]/60">{basics.headline}</p>
            )}
            {basics?.email && (
              <p className="mt-0.5 text-sm text-[#2a1a10]/50">{basics.email}</p>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <Link
              href={`/resumes/${resumeId}/edit`}
              className="rounded-full border border-[#2a1a10]/15 px-3 py-1 text-xs text-[#2a1a10]/70 hover:border-[#5a3825]/30 hover:text-[#2a1a10]"
            >
              Edit
            </Link>
            <button
              type="button"
              onClick={() => {
                if (confirm("Delete this resume?")) {
                  deleteResume.mutate({ resumeId });
                }
              }}
              disabled={deleteResume.isPending}
              className="rounded-full border border-red-200 px-3 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              Delete
            </button>
          </div>
        </div>
      </div>

      {resume.json && (
        <>
          {resume.json.work.length > 0 && (
            <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6">
              <h3 className="mb-4 text-sm font-semibold text-[#2a1a10]">Work experience</h3>
              <div className="space-y-4">
                {resume.json.work.map((w, i) => (
                  <div key={i}>
                    <p className="font-medium text-[#2a1a10]">{w.title} · {w.company}</p>
                    {(w.startDate || w.endDate) && (
                      <p className="text-xs text-[#2a1a10]/50 mt-0.5">
                        {w.startDate} – {w.endDate ?? "Present"}
                      </p>
                    )}
                    {w.description && (
                      <p className="mt-1.5 text-sm text-[#2a1a10]/70 whitespace-pre-wrap">
                        {w.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {resume.json.education.length > 0 && (
            <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6">
              <h3 className="mb-4 text-sm font-semibold text-[#2a1a10]">Education</h3>
              <div className="space-y-3">
                {resume.json.education.map((e, i) => (
                  <div key={i}>
                    <p className="font-medium text-[#2a1a10]">{e.institution}</p>
                    {e.area && <p className="text-sm text-[#2a1a10]/60">{e.studyType} · {e.area}</p>}
                    {(e.startDate || e.endDate) && (
                      <p className="text-xs text-[#2a1a10]/50 mt-0.5">
                        {e.startDate} – {e.endDate ?? "Present"}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {resume.json.skills.length > 0 && (
            <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6">
              <h3 className="mb-3 text-sm font-semibold text-[#2a1a10]">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {resume.json.skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-[#2a1a10]/10 bg-[#2a1a10]/5 px-3 py-1 text-xs text-[#2a1a10]/70"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6">
        <h3 className="mb-3 text-sm font-semibold text-[#2a1a10]">Actions</h3>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/jobs/new"
            className="rounded-full border border-[#2a1a10]/15 px-4 py-2 text-sm text-[#2a1a10]/70 hover:border-[#5a3825]/30 hover:text-[#2a1a10]"
          >
            Add a job to tailor against
          </Link>
        </div>
      </div>
    </div>
  );
}
