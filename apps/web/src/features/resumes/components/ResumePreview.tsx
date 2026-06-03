// HTML preview that mimics the future react-pdf output.
// When `@react-pdf/renderer` is wired in, replace innards with <PDFViewer>.
"use client";

import { MONO } from "@/components/site/theme";
import type { Resume } from "@/features/resumes/lib/types";

export function ResumePreview({ resume }: { resume: Resume }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border bg-surface px-5 py-3">
        <div className={`${MONO} text-[11px] text-primary`}>Preview</div>
        <div className="flex items-center gap-3 text-[12px] text-muted">
          <span className={`${MONO} text-[11px]`}>1 / 1</span>
          <button
            type="button"
            className="rounded-md border border-border px-2 py-0.5 transition-colors duration-150 hover:border-border-strong hover:text-fg cursor-pointer"
          >
            100%
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto bg-surface-2/40 p-4 sm:p-6 md:p-8">
        <div
          className="mx-auto rounded-sm border border-border bg-white text-[#0c0c0c] shadow-card"
          style={{
            width: "min(100%, 612px)",
            aspectRatio: "8.5 / 11",
            padding: "clamp(20px, 5%, 48px)",
            fontFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
            fontSize: 11,
            lineHeight: 1.5,
          }}
        >
          {/* Header */}
          <div className="text-center">
            <div style={{ fontFamily: '"Instrument Serif", Georgia, serif', fontSize: 28, lineHeight: 1.05 }}>
              {resume.basics.name || " "}
            </div>
            <div className="mt-0.5" style={{ fontSize: 10.5, color: "#525252" }}>
              {resume.basics.headline}
            </div>
            <div className="mt-1.5 flex flex-wrap justify-center gap-x-3 gap-y-0.5" style={{ fontSize: 9.5, color: "#525252" }}>
              {[resume.basics.location, resume.basics.email, resume.basics.phone, ...resume.basics.links.map((l) => l.label)]
                .filter(Boolean)
                .map((s, i, a) => (
                  <span key={i}>
                    {s}
                    {i < a.length - 1 ? <span className="ml-3 text-[#bbb]">·</span> : null}
                  </span>
                ))}
            </div>
          </div>

          <Hr />

          {resume.summary && (
            <Section label="Summary">
              <p style={{ marginTop: 4 }}>{resume.summary}</p>
            </Section>
          )}

          {resume.work.length > 0 && (
            <Section label="Experience">
              {resume.work.map((w) => (
                <div key={w.id} style={{ marginTop: 8 }}>
                  <div className="flex items-baseline justify-between">
                    <div style={{ fontWeight: 600, fontSize: 11.5 }}>
                      {w.company} <span style={{ color: "#737373", fontWeight: 400 }}>· {w.role}</span>
                    </div>
                    <div style={{ fontSize: 9.5, color: "#737373" }}>{w.period}</div>
                  </div>
                  <ul style={{ marginTop: 3, paddingLeft: 0, listStyle: "none" }}>
                    {w.bullets.map((b, i) => (
                      <li key={i} style={{ display: "flex", gap: 6, marginTop: 2 }}>
                        <span style={{ marginTop: 6, width: 3, height: 3, borderRadius: 2, background: "#0a0a0a", flexShrink: 0 }} />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </Section>
          )}

          {resume.education.length > 0 && (
            <Section label="Education">
              {resume.education.map((e) => (
                <div key={e.id} style={{ marginTop: 6 }}>
                  <div className="flex items-baseline justify-between">
                    <div style={{ fontWeight: 600 }}>
                      {e.school} <span style={{ color: "#737373", fontWeight: 400 }}>· {e.degree}</span>
                    </div>
                    <div style={{ fontSize: 9.5, color: "#737373" }}>{e.period}</div>
                  </div>
                  {e.detail && <div style={{ fontSize: 10, color: "#525252" }}>{e.detail}</div>}
                </div>
              ))}
            </Section>
          )}

          {resume.skills.length > 0 && (
            <Section label="Skills">
              <div style={{ marginTop: 4, fontSize: 10.5 }}>{resume.skills.join(" · ")}</div>
            </Section>
          )}

          {resume.projects.length > 0 && (
            <Section label="Projects">
              {resume.projects.map((p) => (
                <div key={p.id} style={{ marginTop: 6 }}>
                  <div style={{ fontWeight: 600 }}>
                    {p.name} <span style={{ color: "#737373", fontWeight: 400 }}>— {p.link}</span>
                  </div>
                  <div style={{ fontSize: 10.5 }}>{p.description}</div>
                </div>
              ))}
            </Section>
          )}
        </div>
      </div>
    </div>
  );
}

function Hr() {
  return <div style={{ height: 1, background: "#e5e5e5", margin: "12px 0 4px" }} />;
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginTop: 14 }}>
      <div
        style={{
          fontSize: 9.5,
          fontWeight: 600,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "#4f46e5",
        }}
      >
        {label}
      </div>
      {children}
    </div>
  );
}
