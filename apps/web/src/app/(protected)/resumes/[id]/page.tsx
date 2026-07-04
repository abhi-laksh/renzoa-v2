"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#d9c9ad] bg-[#fbf6ea] p-6 space-y-3">
      <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#2a1a10]/55">{title}</h2>
      {children}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string | undefined | null }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs text-[#2a1a10]/45">{label}</p>
      <p className="text-sm text-[#2a1a10]">{value}</p>
    </div>
  );
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "long", day: "numeric", year: "numeric",
  });
}

export default function ResumeDetailPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data, isLoading, error } = trpc.resume.get.useQuery({ resumeId: id });

  const deleteResume = trpc.resume.delete.useMutation({
    onSuccess() {
      utils.resume.list.invalidate();
      router.push("/resumes");
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10 space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[#2a1a10]/8" />
        <div className="h-40 animate-pulse rounded-2xl bg-[#2a1a10]/8" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-sm text-red-600">{error?.message ?? "Resume not found."}</p>
        <Link href="/resumes" className="mt-4 inline-block text-sm text-[#5a3825] underline">
          ← Back to resumes
        </Link>
      </div>
    );
  }

  const basics = data.data?.basics;
  const work = data.data?.work ?? [];
  const education = data.data?.education ?? [];
  const skills = data.data?.skills ?? [];

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 space-y-8">
      <div>
        <Link
          href="/resumes"
          className="font-mono text-[11px] uppercase tracking-widest text-[#2a1a10]/45 transition hover:text-[#2a1a10]/70"
        >
          ← Resumes
        </Link>
        <div className="mt-3 flex items-start justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">
              {basics?.name ?? "Untitled resume"}
            </h1>
            <p className="mt-1 text-sm text-[#2a1a10]/55">
              Added {formatDate(data.createdAt)}
              {data.parseStatus === "partial" && (
                <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                  Partial parse
                </span>
              )}
            </p>
          </div>
          <button
            onClick={() => {
              if (confirm("Delete this resume? This cannot be undone.")) {
                deleteResume.mutate({ resumeId: id });
              }
            }}
            disabled={deleteResume.isPending}
            className="shrink-0 rounded-full border border-red-200 px-4 py-1.5 text-xs text-red-600 transition hover:bg-red-50 disabled:opacity-40"
          >
            {deleteResume.isPending ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>

      {basics && (
        <Section title="Contact">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Headline" value={basics.headline} />
            <Field label="Email" value={basics.email} />
            <Field label="Phone" value={basics.phone} />
            <Field label="Location" value={basics.location} />
          </div>
          {basics.summary && (
            <p className="mt-2 text-sm text-[#2a1a10]/70 leading-relaxed">{basics.summary}</p>
          )}
          {basics.links.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-1">
              {basics.links.map((l, i) => (
                <a
                  key={i}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#d9c9ad] px-3 py-0.5 text-xs text-[#5a3825] transition hover:border-[#5a3825]/40"
                >
                  {l.label}
                </a>
              ))}
            </div>
          )}
        </Section>
      )}

      {work.length > 0 && (
        <Section title="Experience">
          <div className="space-y-4">
            {work.map((w, i) => (
              <div key={i}>
                <p className="font-semibold text-sm text-[#2a1a10]">{w.title}</p>
                <p className="text-sm text-[#2a1a10]/60">
                  {w.company}
                  {w.location ? ` · ${w.location}` : ""}
                  {(w.startDate || w.endDate) ? ` · ${w.startDate ?? ""}${w.endDate ? ` – ${w.endDate}` : ""}` : ""}
                </p>
                {w.description && (
                  <p className="mt-1 text-sm text-[#2a1a10]/70 leading-relaxed whitespace-pre-line">
                    {w.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

      {education.length > 0 && (
        <Section title="Education">
          <div className="space-y-3">
            {education.map((e, i) => (
              <div key={i}>
                <p className="font-semibold text-sm text-[#2a1a10]">{e.institution}</p>
                <p className="text-sm text-[#2a1a10]/60">
                  {[e.studyType, e.area].filter(Boolean).join(", ")}
                  {(e.startDate || e.endDate) ? ` · ${e.startDate ?? ""}${e.endDate ? ` – ${e.endDate}` : ""}` : ""}
                </p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {skills.length > 0 && (
        <Section title="Skills">
          <div className="flex flex-wrap gap-2">
            {skills.map((s, i) => (
              <span
                key={i}
                className="rounded-full border border-[#d9c9ad] bg-white/60 px-3 py-0.5 text-xs text-[#2a1a10]/80"
              >
                {s}
              </span>
            ))}
          </div>
        </Section>
      )}

      {deleteResume.error && (
        <p className="text-sm text-red-600">{deleteResume.error.message}</p>
      )}
    </div>
  );
}
