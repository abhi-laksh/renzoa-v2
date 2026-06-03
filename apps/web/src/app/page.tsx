import Link from "next/link";
import { brand, features, testimonials } from "@/components/landing/content";
import { faq, companyLogos } from "@/components/landing/extra";
import { SiteShell } from "@/components/site/site-shell";
import { HEAD, MONO } from "@/components/site/theme";
import { EditorPreview } from "@/components/landing/editor-preview";

export const metadata = {
  title: `${brand.name} — Built for the next role`,
  description: brand.pitch,
};

export default function HomePage() {
  return (
    <SiteShell>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-5xl px-6 pb-20 pt-24 md:pt-32">
          <div className="mx-auto max-w-3xl text-center">
            <Link
              href="/blogs"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-[13px] text-muted transition-colors duration-150 hover:border-border-strong hover:text-fg cursor-pointer"
            >
              <span className="rounded-full bg-primary-soft px-1.5 py-0.5 text-[11px] font-medium text-primary">
                New
              </span>
              LinkedIn auto-import is live
              <ArrowRight className="size-3 text-subtle" />
            </Link>
            <h1 className={`${HEAD} mt-7 text-balance text-[3.4rem] leading-[1.02] md:text-[5.4rem]`}>
              The resume,
              <br />
              <em className="text-primary">rewritten for you.</em>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-pretty text-base text-muted md:text-[17px] md:leading-[1.6]">
              Pulls your career story from LinkedIn and tailors a clean resume to any job
              description in under fifteen seconds. Built for people who would rather get hired than
              fight a template.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-2">
              <Link
                href="/login"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-zinc-900 px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-zinc-800 cursor-pointer"
              >
                Get started — free
                <ArrowRight className="size-4" />
              </Link>
              <a
                href="#editor"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-medium text-fg transition-colors duration-150 hover:border-border-strong cursor-pointer"
              >
                <Play className="size-3 text-primary" />
                Watch the 60s walkthrough
              </a>
            </div>
            <p className="mt-5 text-[13px] text-subtle">
              Sign in with Google · No card · 30 seconds to first resume
            </p>
          </div>

          {/* Editor preview */}
          <div id="editor" className="mt-20">
            <EditorPreview />
          </div>
        </div>
      </section>

      {/* logo cloud */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <p className={`${MONO} text-center text-[11px] text-subtle`}>
            Renzoa users have landed roles at
          </p>
          <div className="mt-6 grid grid-cols-2 items-center gap-x-8 gap-y-5 sm:grid-cols-4 lg:grid-cols-8">
            {companyLogos.map((c) => (
              <div key={c} className="text-center">
                <span className="font-display text-lg tracking-tight text-muted">{c}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCT — minimal feature grid */}
      <section id="product" className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="max-w-2xl">
            <SectionEyebrow>The product</SectionEyebrow>
            <h2 className={`${HEAD} mt-3 text-balance text-4xl leading-[1.05] md:text-[2.8rem]`}>
              Powerful where it matters.
              <br />
              <em className="text-fg/60">Invisible everywhere else.</em>
            </h2>
          </div>

          <div className="mt-14 grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.n}
                className="group bg-surface p-7 transition-colors duration-150 hover:bg-surface-2/70"
              >
                <div className="text-[13px] font-medium tabular-nums text-subtle">{f.n}</div>
                <h3 className="mt-3 text-[16px] font-semibold tracking-tight">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-t border-border bg-surface-2/30">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="grid items-end gap-8 md:grid-cols-2">
            <div>
              <SectionEyebrow>How it works</SectionEyebrow>
              <h2 className={`${HEAD} mt-3 text-balance text-4xl leading-[1.05] md:text-[2.8rem]`}>
                Three steps. <em className="text-fg/60">One workflow.</em>
              </h2>
            </div>
            <p className="max-w-md text-sm text-muted md:justify-self-end md:text-right">
              No onboarding wizard. No template gallery. Sign in, import, tailor.
            </p>
          </div>

          <ol className="mt-14 grid gap-4 md:grid-cols-3">
            {[
              { n: "01", title: "Sign in with Google", body: "Two clicks. No forms, no email verification dance." },
              { n: "02", title: "Import or upload", body: "Sync from LinkedIn or drop your existing PDF. Parsed into structured data." },
              { n: "03", title: "Tailor and export", body: "Paste a JD, hit tailor, download a clean PDF and matching cover letter." },
            ].map((s) => (
              <li
                key={s.n}
                className="rounded-xl border border-border bg-surface p-7 transition-colors duration-150 hover:border-border-strong"
              >
                <div className="font-display text-2xl text-primary">{s.n}</div>
                <h3 className="mt-3 text-[16px] font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-2 text-sm text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CHANGELOG */}
      <section id="changelog" className="border-t border-border">
        <div className="mx-auto grid max-w-6xl gap-16 px-6 py-24 md:grid-cols-[1fr_2fr]">
          <div>
            <SectionEyebrow>Recently shipped</SectionEyebrow>
            <h2 className={`${HEAD} mt-3 text-3xl leading-[1.1] md:text-4xl`}>
              Built fast, <em className="text-fg/60">on purpose.</em>
            </h2>
            <p className="mt-4 text-sm text-muted">
              We ship every week. The product you sign in to next month will be sharper than
              today&apos;s.
            </p>
            <Link
              href="/blogs"
              className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline cursor-pointer"
            >
              Full changelog <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <ol className="relative border-l border-border pl-7">
            {[
              {
                v: "v0.4 · Apr 2026",
                t: "LinkedIn auto-import",
                b: "Sync your profile in one click. Roles, skills, projects — parsed and editable inline.",
              },
              {
                v: "v0.3 · Mar 2026",
                t: "ATS parser report",
                b: "Real parser, real PDFs. See exactly what bots see before you apply.",
              },
              {
                v: "v0.2 · Feb 2026",
                t: "Bullet diff & approve",
                b: "Every rewritten bullet is a diff you accept. Nothing changes without consent.",
              },
              {
                v: "v0.1 · Jan 2026",
                t: "First tailor",
                b: "JD in. Tailored resume out. Cover letter and Q&A included.",
              },
            ].map((c) => (
              <li key={c.v} className="relative pb-10 last:pb-0">
                <span className="absolute -left-[33px] top-1.5 size-2.5 rounded-full bg-primary ring-4 ring-bg" />
                <div className={`${MONO} text-[11px] text-subtle`}>{c.v}</div>
                <h3 className="mt-1 text-lg font-semibold tracking-tight">{c.t}</h3>
                <p className="mt-2 max-w-md text-sm text-muted">{c.b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="border-t border-border bg-surface-2/30">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <SectionEyebrow>Loved by users</SectionEyebrow>
          <h2 className={`${HEAD} mt-3 text-balance text-4xl leading-[1.05] md:text-[2.8rem]`}>
            Quietly recommended <em className="text-fg/60">to friends.</em>
          </h2>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {testimonials.map((t) => (
              <figure
                key={t.name}
                className="rounded-xl border border-border bg-surface p-7 transition-colors duration-150 hover:border-border-strong"
              >
                <Quote className="size-5 text-primary" />
                <blockquote className="mt-4 text-lg leading-snug text-fg">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
                    {t.name.charAt(0)}
                  </span>
                  <span>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className={`${MONO} text-[11px] text-subtle`}>{t.role}</div>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-3xl px-6 py-24">
          <h2 className={`${HEAD} text-center text-4xl leading-[1.05] md:text-[2.8rem]`}>
            Questions, <em className="text-fg/60">answered.</em>
          </h2>
          <div className="mt-10 divide-y divide-border rounded-xl border border-border bg-surface">
            {faq.slice(0, 4).map((f, i) => (
              <details
                key={i}
                className="group p-6 [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold">
                  {f.q}
                  <span className="grid size-6 shrink-0 place-items-center rounded-md border border-border text-muted transition-transform duration-150 group-open:rotate-45 group-open:border-primary group-open:text-primary">
                    <Plus className="size-3" />
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline cursor-pointer"
            >
              See all questions <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-4xl px-6 py-28 text-center">
          <h2 className={`${HEAD} text-balance text-5xl leading-[1.02] md:text-[5.4rem]`}>
            Your next role
            <br />
            <em className="text-primary">is one tailored resume away.</em>
          </h2>
          <p className="mx-auto mt-6 max-w-md text-base text-muted">
            Sign in with Google. Import once. Tailor forever.
          </p>
          <Link
            href="/login"
            className="mt-9 inline-flex h-11 items-center gap-2 rounded-md bg-zinc-900 px-6 text-sm font-medium text-white transition-colors duration-150 hover:bg-zinc-800 cursor-pointer"
          >
            Get started — free
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}

function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex items-center gap-2 text-[13px] font-medium text-subtle">
      <span className="h-px w-6 bg-border-strong" />
      {children}
    </div>
  );
}

function ArrowRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}
function Play({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}
function Plus({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className={className} aria-hidden>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
function Quote({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M7 7h4v4H8c0 2 1 3 3 3v3c-4 0-7-2-7-7V7zm9 0h4v4h-3c0 2 1 3 3 3v3c-4 0-7-2-7-7V7z" />
    </svg>
  );
}
