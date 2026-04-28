import Link from "next/link";
import { brand, features, testimonials } from "@/components/landing/content";
import { faq, companyLogos, counters } from "@/components/landing/extra";
import { SiteShell } from "@/components/site/site-shell";
import { HEAD, TINT, TINT_SOFT, SHADOW_CTA, SHADOW_FLOAT } from "@/components/site/theme";

export const metadata = {
  title: `${brand.name} — Built for the next role`,
  description: brand.pitch,
};

export default function HomePage() {
  return (
    <SiteShell>
      {/* HERO */}
      <section className="relative">
        <div className="mx-auto max-w-6xl px-6 pb-24 pt-24 md:pt-32">
          <div className="mx-auto max-w-3xl text-center">
            <span
              className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/55 px-3 py-1 text-xs font-medium backdrop-blur"
              style={{ color: TINT }}
            >
              <span className="size-1.5 rounded-full" style={{ background: TINT }} />
              <span className="font-mono uppercase tracking-widest text-[10px]">v0.4</span>
              LinkedIn auto-import is live
              <span className="text-[#2a1a10]/40">→</span>
            </span>
            <h1 className={`${HEAD} mt-7 text-balance text-[3.4rem] leading-[0.98] md:text-[6.5rem]`}>
              The resume,
              <br />
              <span
                className="italic bg-clip-text text-transparent"
                style={{ backgroundImage: `linear-gradient(120deg, ${TINT}, ${TINT_SOFT}, ${TINT})` }}
              >
                rewritten for you.
              </span>
            </h1>
            <p className="mx-auto mt-7 max-w-xl text-pretty text-lg text-[#2a1a10]/70 md:text-xl">
              Renzoa pulls your career story from LinkedIn, then tailors a clean resume to any job description in under fifteen seconds. Built for people who would rather get hired than design a resume.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login"
                className="rounded-full px-7 py-3.5 text-sm font-semibold text-[#f5ecdc] transition hover:translate-y-[-1px]"
                style={{ background: TINT, boxShadow: SHADOW_CTA }}
              >
                Get started — it&apos;s free →
              </Link>
              <a
                href="#product"
                className="group inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/55 px-7 py-3.5 text-sm font-medium backdrop-blur transition hover:bg-white/75"
              >
                <span
                  className="grid size-5 place-items-center rounded-full text-[10px] text-[#f5ecdc] transition group-hover:scale-110"
                  style={{ background: TINT }}
                >
                  ▸
                </span>
                Watch the 60s walkthrough
              </a>
            </div>
            <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.25em] text-[#2a1a10]/45">
              Sign in with Google · No card · 30 seconds to first resume
            </p>
          </div>

          {/* floating product card */}
          <div className="relative mx-auto mt-24 max-w-6xl">
            <div className="absolute -inset-x-16 -inset-y-10 -z-10 rounded-[40px] bg-gradient-to-tr from-[#c89a6a]/35 via-transparent to-[#5a3825]/25 blur-2xl" />
            <div className="rounded-[28px] border border-white/70 bg-white/55 p-2.5 shadow-[0_60px_120px_-30px_rgba(90,56,37,0.45)] backdrop-blur-2xl">
              <div className="rounded-[20px] border border-white/55 bg-[#fbf6ea]">
                <div className="flex items-center gap-2 border-b border-[#e9dcc1] px-4 py-3">
                  <span className="size-2.5 rounded-full bg-[#e4b07f]" />
                  <span className="size-2.5 rounded-full bg-[#d9c9ad]" />
                  <span className="size-2.5 rounded-full bg-[#c8b89a]" />
                  <span className="ml-3 font-mono text-[11px] text-[#2a1a10]/50">renzoa.app/resumes/123/tailor</span>
                  <div className="ml-auto flex items-center gap-2">
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-700">
                      ATS · 98%
                    </span>
                    <span className="rounded-full px-2 py-0.5 font-mono text-[10px] text-[#f5ecdc]" style={{ background: TINT }}>
                      Match · 96%
                    </span>
                  </div>
                </div>
                <div className="grid gap-5 p-6 md:grid-cols-[230px_1fr_240px]">
                  <aside className="space-y-3 md:border-r md:border-[#e9dcc1] md:pr-5">
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50">Resumes</div>
                    {[
                      { t: "Stripe — Frontend", d: "now", a: true },
                      { t: "Vercel — DX", d: "2d", a: false },
                      { t: "Linear — Platform", d: "5d", a: false },
                      { t: "Anthropic — UX", d: "2w", a: false },
                    ].map((r) => (
                      <div
                        key={r.t}
                        className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs ${
                          r.a ? "bg-[#5a3825] text-[#f5ecdc]" : "bg-white/65"
                        }`}
                      >
                        <span>{r.t}</span>
                        <span className={`font-mono text-[10px] ${r.a ? "text-[#f5ecdc]/70" : "text-[#2a1a10]/40"}`}>
                          {r.d}
                        </span>
                      </div>
                    ))}
                    <div className="rounded-lg border border-dashed border-[#c8b89a] px-2.5 py-2 text-center text-xs text-[#2a1a10]/55">
                      + New from JD
                    </div>
                  </aside>

                  <div className="min-w-0">
                    <div className="font-serif text-2xl">Alex Carter</div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50">
                      Senior Frontend Engineer · Payments
                    </div>
                    <div className="mt-3 h-px bg-[#e9dcc1]" />
                    <div className="mt-4 space-y-2.5 text-[12.5px] leading-snug">
                      {[
                        "Led TypeScript migration across a 60K-LOC checkout app, cutting payment errors 22% and shipping ahead of schedule.",
                        "Owned the frontend design system used by 40+ engineers; reduced ticket churn 31% in the first quarter.",
                        "Authored ATS-grade documentation across 12 microservices, removing onboarding bottlenecks for new hires.",
                      ].map((b, i) => (
                        <div key={i} className="flex gap-2">
                          <span style={{ color: TINT }}>▸</span>
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 inline-flex flex-wrap gap-1.5">
                      {["TypeScript", "React", "Stripe", "Design Systems", "Edge SSR"].map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-[#5a3825]/10 px-2 py-0.5 text-[10px] font-semibold"
                          style={{ color: TINT }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <aside className="space-y-3 rounded-xl border border-[#e9dcc1] bg-white/55 p-3">
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50">Tailoring</div>
                    {[
                      { l: "Reading JD", v: 100 },
                      { l: "Mapping skills", v: 100 },
                      { l: "Rewriting bullets", v: 92 },
                      { l: "Ranking output", v: 64 },
                    ].map((s) => (
                      <div key={s.l}>
                        <div className="flex items-center justify-between text-[11px]">
                          <span>{s.l}</span>
                          <span className="font-mono" style={{ color: TINT }}>{s.v}%</span>
                        </div>
                        <div className="mt-1 h-1 rounded bg-[#e9dcc1]">
                          <div className="h-full rounded" style={{ width: `${s.v}%`, background: TINT }} />
                        </div>
                      </div>
                    ))}
                    <div className="mt-3 rounded-lg border border-[#e9dcc1] bg-[#fbf6ea] p-3">
                      <div className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50">Diff · last bullet</div>
                      <div className="mt-2 rounded bg-emerald-100/80 p-2 text-[10.5px] leading-snug text-emerald-900">
                        Cut payment errors 22% via TypeScript migration across checkout.
                      </div>
                    </div>
                  </aside>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* logo cloud */}
      <section>
        <div className="mx-auto max-w-6xl px-6 pb-6">
          <p className="text-center font-mono text-[11px] uppercase tracking-[0.3em] text-[#2a1a10]/45">
            Renzoa users have landed roles at
          </p>
          <div className="mt-5 grid grid-cols-2 items-center gap-x-6 gap-y-4 sm:grid-cols-4 lg:grid-cols-8">
            {companyLogos.map((c) => (
              <div key={c} className="text-center">
                <span className="font-serif text-xl tracking-tight text-[#2a1a10]/65">{c}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BENTO */}
      <section id="product" className="border-t border-[#2a1a10]/10 mt-20">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="flex flex-col items-baseline gap-2 md:flex-row md:justify-between">
            <div className="max-w-xl">
              <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: TINT }}>The product</p>
              <h2 className={`${HEAD} mt-3 text-balance text-5xl italic leading-[1] md:text-6xl`}>
                Powerful where it matters,
                <span className="not-italic"> invisible everywhere else.</span>
              </h2>
            </div>
            <p className="max-w-sm text-[#2a1a10]/65">
              Six surfaces, one workflow. Each one earns its keep — no fluff, no fake AI, no dead toggles.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-6 md:grid-rows-[auto_auto]">
            <div className="md:col-span-4 md:row-span-2 rounded-3xl border border-white/70 bg-white/55 p-7 backdrop-blur shadow-[0_20px_50px_-25px_rgba(90,56,37,0.25)]">
              <div className="flex items-center justify-between">
                <div className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: TINT }}>01 · Tailor</div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/45">12.4s avg</div>
              </div>
              <h3 className={`${HEAD} mt-3 text-3xl italic md:text-4xl`}>Bullets, rewritten honestly.</h3>
              <p className="mt-3 max-w-md text-sm text-[#2a1a10]/70">
                Renzoa rewrites bullets you already have to match the JD — quantified, role-specific, true. Diff every change before you accept it.
              </p>
              <div className="mt-6 grid gap-2 text-[12px] leading-snug">
                <div className="rounded-xl bg-red-100/80 p-3 text-red-900/70 line-through">
                  Worked on frontend stuff for the team and helped ship things.
                </div>
                <div className="text-center font-mono text-[10px] text-[#2a1a10]/40">↓</div>
                <div className="rounded-xl bg-emerald-100/80 p-3 text-emerald-900">
                  Led TypeScript migration across 60K LOC checkout app, cutting payment errors 22% and shipping ahead of schedule.
                </div>
              </div>
            </div>

            <div className="md:col-span-2 rounded-3xl border border-[#2a1a10]/10 bg-[#fbf6ea] p-6">
              <div className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: TINT }}>02 · Verify</div>
              <h3 className={`${HEAD} mt-3 text-2xl italic`}>ATS-clean. Provably.</h3>
              <div className="mt-5 grid gap-2 text-xs">
                {[["Name + contact", 100], ["Roles parsed", 100], ["Skills extracted", 96], ["Dates aligned", 92]].map(([k, v]) => (
                  <div key={String(k)}>
                    <div className="flex items-center justify-between">
                      <span>{k}</span>
                      <span className="font-mono" style={{ color: TINT }}>{v}%</span>
                    </div>
                    <div className="mt-1 h-1 rounded bg-[#e9dcc1]">
                      <div className="h-full rounded" style={{ width: `${v}%`, background: TINT }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-2 rounded-3xl p-6 text-[#f5ecdc]" style={{ background: `linear-gradient(135deg, ${TINT}, #3a2517)` }}>
              <div className="font-mono text-xs uppercase tracking-[0.25em] text-[#f5ecdc]/70">Live</div>
              <div className={`${HEAD} mt-3 text-6xl italic`}>{counters.users}</div>
              <p className="mt-2 text-sm text-[#f5ecdc]/75">
                Job seekers tailoring resumes this month. {counters.applications} applications sent.
              </p>
              <div className="mt-5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#f5ecdc]/60">
                <span className="size-1.5 animate-pulse rounded-full bg-[#c89a6a]" />
                Updated minute by minute
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-6">
            <div className="md:col-span-3 rounded-3xl border border-[#2a1a10]/10 bg-[#fbf6ea] p-7">
              <div className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: TINT }}>03 · Import</div>
              <h3 className={`${HEAD} mt-3 text-3xl italic`}>LinkedIn → structured data.</h3>
              <p className="mt-3 text-sm text-[#2a1a10]/70">One click. No copy-paste. Edit anything inline.</p>
              <div className="mt-5 grid gap-2">
                {[
                  { t: "Stripe · Senior Frontend", d: "2022 – Now" },
                  { t: "Vercel · Frontend Engineer", d: "2020 – 2022" },
                  { t: "Figma · Design Eng intern", d: "2019" },
                ].map((r) => (
                  <div key={r.t} className="flex items-center justify-between rounded-lg border border-[#e9dcc1] bg-white/70 px-3 py-2.5">
                    <div>
                      <div className="text-sm">{r.t}</div>
                      <div className="font-mono text-[10px] text-[#2a1a10]/50">{r.d}</div>
                    </div>
                    <span className="font-mono text-[10px]" style={{ color: TINT }}>✓ parsed</span>
                  </div>
                ))}
              </div>
            </div>

            <figure className="md:col-span-3 rounded-3xl border border-white/70 bg-white/55 p-7 backdrop-blur">
              <div className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: TINT }}>04 · The result</div>
              <blockquote className={`${HEAD} mt-4 text-3xl italic leading-snug md:text-4xl`}>
                &ldquo;Twelve tailored apps in an hour. Two callbacks the next day. This is unfair.&rdquo;
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full font-serif text-[#f5ecdc]" style={{ background: TINT }}>A</span>
                <span>
                  <div className="text-sm font-semibold">Aanya R.</div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50">Product Designer · ex-Stripe</div>
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* BUILT FOR */}
      <section id="built-for" className="border-t border-[#2a1a10]/10">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: TINT }}>Built for</p>
            <h2 className={`${HEAD} mt-3 text-balance text-5xl italic leading-[1] md:text-6xl`}>
              Whoever is reading this,
              <span className="not-italic"> probably you.</span>
            </h2>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              { role: "Engineers", line: "Honest bullets, real metrics, no \"synergized\" anywhere.", kw: ["TypeScript", "Latency", "Migration"] },
              { role: "Designers", line: "Process narratives that survive a recruiter scan.", kw: ["Systems", "Research", "Shipped"] },
              { role: "PMs", line: "Outcome-led story told in numbers reviewers actually read.", kw: ["Launches", "Adoption", "ARR"] },
              { role: "Marketing", line: "Campaign results, not vanity. Quantified, role-pointed.", kw: ["CAC", "Lift", "Pipeline"] },
              { role: "Operations", line: "Process improvements written like a real engineer would.", kw: ["Throughput", "SLAs", "Cost"] },
              { role: "New grads", line: "Honest first resume from projects, internships, and ambition.", kw: ["Projects", "OSS", "GPA"] },
            ].map((r) => (
              <div key={r.role} className="group rounded-2xl border border-[#2a1a10]/10 bg-[#fbf6ea] p-6 transition hover:bg-white">
                <div className={`${HEAD} text-2xl italic`}>{r.role}.</div>
                <p className="mt-3 text-sm text-[#2a1a10]/70">{r.line}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {r.kw.map((k) => (
                    <span key={k} className="rounded-md bg-[#5a3825]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest" style={{ color: TINT }}>
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CHANGELOG */}
      <section id="changelog" className="border-t border-[#2a1a10]/10">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-24 md:grid-cols-[1fr_2fr]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: TINT }}>Recently shipped</p>
            <h2 className={`${HEAD} mt-3 text-4xl italic md:text-5xl`}>Built fast, on purpose.</h2>
            <p className="mt-4 text-[#2a1a10]/70">
              We ship every week. The product you sign in to next month will be sharper than the one you sign in to today.
            </p>
            <Link href="/blogs" className="mt-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em]" style={{ color: TINT }}>
              Full changelog <span>→</span>
            </Link>
          </div>
          <ol className="relative border-l border-[#2a1a10]/15 pl-8">
            {[
              { v: "v0.4 · Apr 2026", t: "LinkedIn auto-import", b: "Sync your profile in one click. Roles, skills, projects — parsed and editable inline." },
              { v: "v0.3 · Mar 2026", t: "ATS parser report", b: "Real parser, real PDFs. See exactly what bots see before you apply." },
              { v: "v0.2 · Feb 2026", t: "Bullet diff & approve", b: "Every rewritten bullet is a diff you accept. Nothing changes without your consent." },
              { v: "v0.1 · Jan 2026", t: "First tailor", b: "JD in. Tailored resume out. Cover letter and Q&A included." },
            ].map((c) => (
              <li key={c.v} className="relative pb-8 last:pb-0">
                <span className="absolute -left-[37px] top-1 grid size-4 place-items-center rounded-full border-4 border-[#f5ecdc]" style={{ background: TINT }} />
                <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#2a1a10]/45">{c.v}</div>
                <h3 className={`${HEAD} mt-1 text-2xl italic`}>{c.t}</h3>
                <p className="mt-2 max-w-lg text-sm text-[#2a1a10]/70">{c.b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* SPOTLIGHT */}
      <section className="border-t border-[#2a1a10]/10">
        <div className="mx-auto max-w-6xl px-6 py-28">
          <div className="grid items-center gap-12 md:grid-cols-[1.2fr_1fr]">
            <figure>
              <div className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: TINT }}>Customer story</div>
              <blockquote className={`${HEAD} mt-5 text-balance text-5xl italic leading-[1.05] md:text-6xl`}>
                &ldquo;Got my first FAANG callback in eighteen months. The JD-tailoring is unreasonably good.&rdquo;
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-4">
                <span className="grid size-12 place-items-center rounded-full font-serif text-xl text-[#f5ecdc]" style={{ background: TINT }}>J</span>
                <span>
                  <div className="font-semibold">Jordan K.</div>
                  <div className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/55">PM, ex–early-stage · 4 offers</div>
                </span>
              </figcaption>
            </figure>
            <div className="rounded-3xl border border-white/70 bg-white/55 p-7 backdrop-blur shadow-[0_30px_60px_-30px_rgba(90,56,37,0.35)]">
              <div className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: TINT }}>Outcome</div>
              <div className="mt-5 grid grid-cols-2 gap-4">
                {[
                  { k: "47", v: "Tailored apps" },
                  { k: "4×", v: "More callbacks" },
                  { k: "4", v: "Final-round offers" },
                  { k: "18mo", v: "Plateau ended" },
                ].map((m) => (
                  <div key={m.v} className="rounded-2xl border border-[#2a1a10]/10 bg-[#fbf6ea] p-4">
                    <div className={`${HEAD} text-3xl italic`} style={{ color: TINT }}>{m.k}</div>
                    <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/55">{m.v}</div>
                  </div>
                ))}
              </div>
              <Link href="/blogs" className="mt-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em]" style={{ color: TINT }}>
                Read the full story <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="border-t border-[#2a1a10]/10">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: TINT }}>Loved by users</p>
          <h2 className={`${HEAD} mt-3 text-balance text-4xl italic md:text-5xl`}>Quietly recommended to friends.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {testimonials.map((t) => (
              <figure key={t.name} className="rounded-2xl border border-white/70 bg-white/55 p-7 shadow-sm backdrop-blur">
                <blockquote className={`${HEAD} text-2xl italic leading-snug`}>&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full font-serif text-sm text-[#f5ecdc]" style={{ background: TINT }}>
                    {t.name.charAt(0)}
                  </span>
                  <span>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50">{t.role}</div>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES TIGHT */}
      <section className="border-t border-[#2a1a10]/10 bg-[#f5ecdc]/40">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: TINT }}>Everything else</p>
            <h2 className={`${HEAD} mt-3 text-balance text-4xl italic md:text-5xl`}>The fine print, made beautiful.</h2>
          </div>
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-[#2a1a10]/10 bg-[#2a1a10]/10 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.n} className="bg-[#fbf6ea] p-6 transition hover:bg-white">
                <div className="font-mono text-xs" style={{ color: TINT_SOFT }}>{f.n}</div>
                <h3 className="mt-3 text-lg font-semibold tracking-tight">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#2a1a10]/70">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ TEASER */}
      <section className="border-t border-[#2a1a10]/10">
        <div className="mx-auto max-w-3xl px-6 py-20">
          <h2 className={`${HEAD} text-center text-4xl italic md:text-5xl`}>Questions, answered.</h2>
          <div className="mt-10 divide-y divide-[#2a1a10]/10 rounded-2xl border border-[#2a1a10]/10 bg-white/45 backdrop-blur">
            {faq.slice(0, 4).map((f, i) => (
              <details key={i} className="group p-6 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span className="grid size-7 shrink-0 place-items-center rounded-full text-[#f5ecdc] transition group-open:rotate-45" style={{ background: TINT }}>+</span>
                </summary>
                <p className="mt-3 text-sm text-[#2a1a10]/70">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link href="/pricing" className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: TINT }}>
              See all questions on pricing →
            </Link>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative">
        <div className="mx-auto max-w-5xl px-6 py-28 text-center">
          <h2 className={`${HEAD} text-balance text-6xl italic leading-[1] md:text-8xl`}>
            Your next role
            <br />
            <span className="not-italic bg-clip-text text-transparent" style={{ backgroundImage: `linear-gradient(120deg, ${TINT}, ${TINT_SOFT})` }}>
              is one tailored resume away.
            </span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[#2a1a10]/70">Sign in with Google. Import once. Tailor forever.</p>
          <Link
            href="/login"
            className="mt-10 inline-block rounded-full px-9 py-4 text-sm font-semibold text-[#f5ecdc] transition hover:translate-y-[-1px]"
            style={{ background: TINT, boxShadow: SHADOW_FLOAT }}
          >
            Get started — it&apos;s free →
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
