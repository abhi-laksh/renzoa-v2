"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import dayjs from "dayjs";
import { ResumeStatusBadge } from "@/features/resumes/components/ResumeStatusBadge";

export default function ResumeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: resume, isLoading, error } = trpc.resume.get.useQuery({ resumeId: id });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-8">
        <div className="space-y-4">
          <div className="h-8 w-1/2 animate-pulse rounded bg-border/40" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-border/40" />
          <div className="h-64 animate-pulse rounded bg-border/40" />
        </div>
      </div>
    );
  }

  if (error || !resume) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-8">
        <p className="text-sm text-red-600">{error?.message ?? "Resume not found."}</p>
        <Link href="/resumes" className="mt-3 inline-block text-sm text-muted hover:text-fg">
          ← Back to resumes
        </Link>
      </div>
    );
  }

  const basics = resume.data?.basics;

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-6">
        <Link href="/resumes" className="text-sm text-muted hover:text-fg">
          ← Resumes
        </Link>
      </div>

      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-fg">
            {basics?.name ?? "Untitled Resume"}
          </h1>
          {basics?.headline && (
            <p className="mt-1 text-base text-muted">{basics.headline}</p>
          )}
          <p className="mt-2 text-xs text-muted/70">
            Added {dayjs(resume.createdAt).format("MMM D, YYYY")}
          </p>
        </div>
        <ResumeStatusBadge status={resume.parseStatus} />
      </div>

      {resume.data && (
        <div className="space-y-8">
          {basics && (
            <Section title="Contact">
              <dl className="grid gap-1 text-sm">
                {basics.email && <Row label="Email" value={basics.email} />}
                {basics.phone && <Row label="Phone" value={basics.phone} />}
                {basics.location && <Row label="Location" value={basics.location} />}
              </dl>
            </Section>
          )}

          {basics?.summary && (
            <Section title="Summary">
              <p className="whitespace-pre-wrap text-sm text-fg leading-relaxed">
                {basics.summary}
              </p>
            </Section>
          )}

          {resume.data.work.length > 0 && (
            <Section title="Experience">
              <ul className="space-y-4">
                {resume.data.work.map((w, i) => (
                  <li key={i} className="border-l-2 border-border pl-4">
                    <p className="font-medium text-fg">{w.title}</p>
                    <p className="text-sm text-muted">
                      {w.company}
                      {(w.startDate || w.endDate) && (
                        <span className="ml-2 text-muted/70">
                          {w.startDate} – {w.endDate ?? "Present"}
                        </span>
                      )}
                    </p>
                    {w.description && (
                      <p className="mt-1 whitespace-pre-wrap text-sm text-fg/80 leading-relaxed">
                        {w.description}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {resume.data.education.length > 0 && (
            <Section title="Education">
              <ul className="space-y-3">
                {resume.data.education.map((e, i) => (
                  <li key={i}>
                    <p className="font-medium text-fg">{e.institution}</p>
                    {e.area && (
                      <p className="text-sm text-muted">
                        {e.studyType ? `${e.studyType} in ` : ""}
                        {e.area}
                      </p>
                    )}
                    {(e.startDate || e.endDate) && (
                      <p className="text-xs text-muted/70">
                        {e.startDate} – {e.endDate ?? "Present"}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {resume.data.skills.length > 0 && (
            <Section title="Skills">
              <div className="flex flex-wrap gap-1.5">
                {resume.data.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </Section>
          )}
        </div>
      )}

      {!resume.data && resume.parseStatus !== "complete" && (
        <div className="rounded-lg border border-border bg-surface p-6 text-center">
          <p className="text-muted">
            {resume.parseStatus === null || resume.parseStatus === undefined
              ? "Your resume is being parsed. Check back shortly."
              : "Resume parsing did not complete successfully."}
          </p>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="w-20 shrink-0 text-muted">{label}</dt>
      <dd className="text-fg">{value}</dd>
    </div>
  );
}
