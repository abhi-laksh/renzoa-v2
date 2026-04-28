import Link from "next/link";
import { brand } from "@/components/landing/content";
import { counters } from "@/components/landing/extra";
import { SiteShell } from "@/components/site/site-shell";
import { HEAD, TINT, TINT_SOFT, SHADOW_CTA } from "@/components/site/theme";

export const metadata = {
  title: `About — ${brand.name}`,
  description: "Why we built Renzoa, who we built it for, and what we believe about resumes.",
};

const PRINCIPLES = [
  {
    n: "01",
    t: "Honest beats clever.",
    b: "We will never invent experience. We rewrite the experience you have so the right people can read it. That&apos;s the entire deal.",
  },
  {
    n: "02",
    t: "The fastest tool wins.",
    b: "Tailoring a resume to a job should take seconds, not hours. Anything that costs an hour, we make cost twelve seconds.",
  },
  {
    n: "03",
    t: "Show the parser.",
    b: "Recruiters see the parsed record, not your beautiful PDF. We surface what the bot sees so you can fix it before applying.",
  },
  {
    n: "04",
    t: "Beta users keep beta pricing.",
    b: "Forever. If you trusted us early, you don&apos;t pay more later. That promise is load-bearing.",
  },
];

const TEAM = [
  { n: "Marcus T.", r: "Co-founder · Engineering", b: "Ex-Stripe. Built three resume tools before this one. None of them honest." },
  { n: "Priya N.", r: "Co-founder · Product", b: "Ex-Notion. Believes the best products are the ones that disappear." },
  { n: "Liam W.", r: "Founding Engineer", b: "Has read every resume parser RFC twice. Wishes he hadn&apos;t needed to." },
  { n: "Aanya R.", r: "Founding Designer", b: "Refuses to ship a thing she wouldn&apos;t personally use to job hunt." },
];

export default function AboutPage() {
  return (
    <SiteShell>
      {/* hero */}
      <section className="relative">
        <div className="mx-auto max-w-4xl px-6 pb-20 pt-24 text-center md:pt-32">
          <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: TINT }}>About</p>
          <h1 className={`${HEAD} mt-5 text-balance text-5xl leading-[1.02] md:text-7xl`}>
            We built Renzoa for the
            <br />
            <span
              className="italic bg-clip-text text-transparent"
              style={{ backgroundImage: `linear-gradient(120deg, ${TINT}, ${TINT_SOFT}, ${TINT})` }}
            >
              version of us still job hunting.
            </span>
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-pretty text-lg text-[#2a1a10]/70 md:text-xl">
            Every founder here has been on the wrong side of a resume rewrite at midnight. So we built the tool we wished existed: honest, fast, and quiet about itself.
          </p>
        </div>
      </section>

      {/* manifesto */}
      <section className="border-t border-[#2a1a10]/10">
        <div className="mx-auto max-w-3xl px-6 py-20">
          <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: TINT }}>The thesis</p>
          <h2 className={`${HEAD} mt-4 text-4xl italic md:text-5xl`}>
            Resumes are broken because everyone optimized the wrong thing.
          </h2>
          <div className="mt-8 space-y-5 text-lg leading-[1.7] text-[#2a1a10]/80">
            <p>
              <span className="float-left mr-3 mt-1 font-serif text-7xl leading-[0.85]" style={{ color: TINT }}>F</span>
              or two decades, resume tools competed on templates. Pretty fonts, two columns versus one, color or no color. None of which the recruiter cares about. The recruiter cares about whether your resume answers the job description in front of them.
            </p>
            <p>
              The thing that was missing, until now, was the part where the resume was rewritten to point at the role. Because doing that by hand for thirty applications takes a part-time job. So we built the part-time job, and we made it free during beta.
            </p>
            <p>
              Renzoa does one thing well: it takes your career, and it points the relevant parts at the job in front of you. No invented experience, no fake metrics, no LinkedIn-doublespeak. Just the version of your real story that this team needs to read.
            </p>
          </div>
        </div>
      </section>

      {/* principles bento */}
      <section className="border-t border-[#2a1a10]/10">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: TINT }}>Principles</p>
            <h2 className={`${HEAD} mt-3 text-balance text-5xl italic md:text-6xl`}>
              Four lines we won&apos;t cross.
            </h2>
          </div>
          <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-[#2a1a10]/10 bg-[#2a1a10]/10 md:grid-cols-2">
            {PRINCIPLES.map((p) => (
              <div key={p.n} className="bg-[#fbf6ea] p-8 transition hover:bg-white">
                <div className="font-mono text-xs" style={{ color: TINT_SOFT }}>{p.n}</div>
                <h3 className={`${HEAD} mt-3 text-3xl italic`}>{p.t}</h3>
                <p className="mt-3 text-[#2a1a10]/70" dangerouslySetInnerHTML={{ __html: p.b }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* numbers */}
      <section className="border-y border-[#2a1a10]/10">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-[#2a1a10]/10 md:grid-cols-4">
          {[
            { k: counters.users, v: "Active users" },
            { k: counters.applications, v: "Applications sent" },
            { k: counters.callbacks, v: "More callbacks" },
            { k: counters.parsePassRate, v: "ATS pass-rate" },
          ].map((m) => (
            <div key={m.v} className="bg-[#f5ecdc] p-8">
              <div className={`${HEAD} text-5xl italic`} style={{ color: TINT }}>{m.k}</div>
              <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.25em] text-[#2a1a10]/55">{m.v}</div>
            </div>
          ))}
        </div>
      </section>

      {/* team */}
      <section>
        <div className="mx-auto max-w-6xl px-6 py-24">
          <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: TINT }}>The team</p>
          <h2 className={`${HEAD} mt-3 text-balance text-5xl italic md:text-6xl`}>
            Small, on purpose.
          </h2>
          <p className="mt-3 max-w-xl text-[#2a1a10]/70">
            Four people. One product. Every line of code reviewed by a co-founder. We will stay this small until it stops being an advantage.
          </p>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {TEAM.map((p, i) => (
              <div key={p.n} className="rounded-2xl border border-[#2a1a10]/10 bg-[#fbf6ea] p-6 transition hover:bg-white">
                <div className="flex items-start gap-4">
                  <span
                    className="grid size-12 shrink-0 place-items-center rounded-full font-serif text-lg text-[#f5ecdc]"
                    style={{ background: i % 2 === 0 ? TINT : "#3a2517" }}
                  >
                    {p.n.charAt(0)}
                  </span>
                  <div>
                    <div className={`${HEAD} text-2xl italic`}>{p.n}</div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/55">{p.r}</div>
                    <p className="mt-3 text-sm text-[#2a1a10]/70" dangerouslySetInnerHTML={{ __html: p.b }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-[#2a1a10]/10">
        <div className="mx-auto max-w-4xl px-6 py-24 text-center">
          <h2 className={`${HEAD} text-balance text-5xl italic md:text-6xl`}>
            That&apos;s us.{" "}
            <span className="not-italic bg-clip-text text-transparent" style={{ backgroundImage: `linear-gradient(120deg, ${TINT}, ${TINT_SOFT})` }}>
              Try the product.
            </span>
          </h2>
          <Link
            href="/login"
            className="mt-9 inline-block rounded-full px-8 py-4 text-sm font-semibold text-[#f5ecdc] transition hover:translate-y-[-1px]"
            style={{ background: TINT, boxShadow: SHADOW_CTA }}
          >
            Get started — it&apos;s free →
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
