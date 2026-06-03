import Link from "next/link";
import { brand } from "@/components/landing/content";
import { counters } from "@/components/landing/extra";
import { SiteShell } from "@/components/site/site-shell";
import { HEAD, MONO } from "@/components/site/theme";

export const metadata = {
  title: `About — ${brand.name}`,
  description: "Why we built Renzoa, who we built it for, and what we believe about resumes.",
};

const PRINCIPLES = [
  { n: "01", t: "Honest beats clever.", b: "We will never invent experience. We rewrite the experience you have so the right people can read it. That's the entire deal." },
  { n: "02", t: "The fastest tool wins.", b: "Tailoring a resume to a job should take seconds, not hours. Anything that costs an hour, we make cost twelve seconds." },
  { n: "03", t: "Show the parser.", b: "Recruiters see the parsed record, not your beautiful PDF. We surface what the bot sees so you can fix it before applying." },
  { n: "04", t: "Beta users keep beta pricing.", b: "Forever. If you trusted us early, you don't pay more later. That promise is load-bearing." },
];

const TEAM = [
  { n: "Marcus T.", r: "Co-founder · Engineering", b: "Ex-Stripe. Built three resume tools before this one. None of them honest." },
  { n: "Priya N.", r: "Co-founder · Product", b: "Ex-Notion. Believes the best products are the ones that disappear." },
  { n: "Liam W.", r: "Founding Engineer", b: "Has read every resume parser RFC twice. Wishes he hadn't needed to." },
  { n: "Aanya R.", r: "Founding Designer", b: "Refuses to ship a thing she wouldn't personally use to job hunt." },
];

export default function AboutPage() {
  return (
    <SiteShell>
      <section>
        <div className="mx-auto max-w-4xl px-6 pb-16 pt-20 text-center md:pt-28">
          <p className={`${MONO} text-[11px] text-primary`}>About</p>
          <h1 className={`${HEAD} mt-4 text-balance text-5xl leading-[1.02] md:text-7xl`}>
            We built Renzoa for the
            <br />
            <em className="text-primary">version of us still job hunting.</em>
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-pretty text-base text-muted md:text-lg">
            Every founder here has been on the wrong side of a resume rewrite at midnight. So we built the tool we wished existed: honest, fast, and quiet about itself.
          </p>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-3xl px-6 py-20">
          <p className={`${MONO} text-[11px] text-primary`}>The thesis</p>
          <h2 className={`${HEAD} mt-3 text-3xl md:text-4xl`}>
            Resumes are broken because everyone optimised the <em className="text-fg/60">wrong thing.</em>
          </h2>
          <div className="mt-8 space-y-5 text-base leading-relaxed text-fg/85">
            <p>For two decades, resume tools competed on templates. Pretty fonts, two columns versus one, color or no color. None of which the recruiter cares about. The recruiter cares about whether your resume answers the job description in front of them.</p>
            <p>The thing that was missing, until now, was the part where the resume was rewritten to point at the role. Because doing that by hand for thirty applications takes a part-time job. So we built the part-time job, and we made it free during beta.</p>
            <p>Renzoa does one thing well: it takes your career, and it points the relevant parts at the job in front of you. No invented experience, no fake metrics, no LinkedIn-doublespeak. Just the version of your real story that this team needs to read.</p>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-surface-2/40">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className={`${MONO} text-[11px] text-primary`}>Principles</p>
          <h2 className={`${HEAD} mt-3 text-balance text-4xl md:text-5xl`}>
            Four lines we <em className="text-fg/60">won&apos;t cross.</em>
          </h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2">
            {PRINCIPLES.map((p) => (
              <div key={p.n} className="bg-surface p-7 transition-colors duration-150 hover:bg-primary-soft/40">
                <div className={`${MONO} text-[11px] text-primary`}>{p.n}</div>
                <h3 className="mt-3 text-xl font-semibold tracking-tight">{p.t}</h3>
                <p className="mt-2 text-sm text-muted">{p.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px overflow-hidden border-x border-border bg-border md:grid-cols-4">
          {[
            { k: counters.users, v: "Active users" },
            { k: counters.applications, v: "Applications sent" },
            { k: counters.callbacks, v: "More callbacks" },
            { k: counters.parsePassRate, v: "ATS pass-rate" },
          ].map((m) => (
            <div key={m.v} className="bg-surface p-7">
              <div className="font-display text-4xl text-primary">{m.k}</div>
              <div className={`${MONO} mt-2 text-[11px] text-subtle`}>{m.v}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className={`${MONO} text-[11px] text-primary`}>The team</p>
          <h2 className={`${HEAD} mt-3 text-balance text-4xl md:text-5xl`}>
            Small, <em className="text-fg/60">on purpose.</em>
          </h2>
          <p className="mt-3 max-w-xl text-sm text-muted">
            Four people. One product. Every line of code reviewed by a co-founder.
          </p>
          <div className="mt-10 grid gap-3 md:grid-cols-2">
            {TEAM.map((p) => (
              <div key={p.n} className="rounded-xl border border-border bg-surface p-6 transition-colors duration-150 hover:border-border-strong">
                <div className="flex items-start gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
                    {p.n.charAt(0)}
                  </span>
                  <div>
                    <div className="text-base font-semibold tracking-tight">{p.n}</div>
                    <div className={`${MONO} text-[11px] text-subtle`}>{p.r}</div>
                    <p className="mt-3 text-sm text-muted">{p.b}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-3xl px-6 py-24 text-center">
          <h2 className={`${HEAD} text-balance text-4xl md:text-5xl`}>
            That&apos;s us. <em className="text-primary">Try the product.</em>
          </h2>
          <Link
            href="/login"
            className="mt-8 inline-flex items-center gap-2 rounded-md bg-zinc-900 px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-zinc-800 cursor-pointer"
          >
            Get started — free
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
