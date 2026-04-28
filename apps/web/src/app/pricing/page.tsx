import Link from "next/link";
import { brand } from "@/components/landing/content";
import { faq } from "@/components/landing/extra";
import { SiteShell } from "@/components/site/site-shell";
import { HEAD, TINT, TINT_SOFT, SHADOW_CTA, SHADOW_FLOAT } from "@/components/site/theme";

export const metadata = {
  title: `Pricing — ${brand.name}`,
  description: "Free during beta. Forever-fair after. Beta users keep beta pricing for life.",
};

const TIERS = [
  {
    name: "Beta",
    price: "$0",
    cadence: "/month",
    blurb: "Everything unlocked while we cook.",
    features: [
      "Unlimited tailored resumes",
      "Cover letters + interview Q&A",
      "LinkedIn auto-import",
      "ATS parser report on every export",
      "PDF + DOCX downloads",
      "Beta pricing locked for life",
    ],
    cta: "Start free with Google →",
    ctaHref: "/login",
    highlight: true,
    note: "No card. Cancel by closing the tab.",
  },
  {
    name: "Pro",
    price: "$12",
    cadence: "/month",
    blurb: "Post-GA tier. Beta users never see this price.",
    features: [
      "Everything in Beta",
      "Multiple LinkedIn profiles",
      "Custom resume templates",
      "JD URL fetch (no copy-paste)",
      "Unlimited cover-letter rewrites",
      "Priority email support",
    ],
    cta: "Available at GA",
    ctaHref: "#",
    highlight: false,
    note: "Pricing kicks in at general availability.",
  },
  {
    name: "Teams",
    price: "Talk",
    cadence: "to us",
    blurb: "For bootcamps, career services, and outplacement firms.",
    features: [
      "Seats for 25+ candidates",
      "Org-wide template library",
      "SSO + SCIM provisioning",
      "Aggregate analytics dashboard",
      "Volume contract pricing",
      "Dedicated success engineer",
    ],
    cta: "Contact sales",
    ctaHref: "#",
    highlight: false,
    note: "Discounts available for non-profit programs.",
  },
];

const COMPARE = [
  { f: "Tailored resumes", b: "Unlimited", p: "Unlimited", t: "Unlimited" },
  { f: "Cover letters & Q&A", b: "✓", p: "✓", t: "✓" },
  { f: "LinkedIn auto-import", b: "✓", p: "✓", t: "✓" },
  { f: "ATS parser report", b: "✓", p: "✓", t: "✓" },
  { f: "Multiple LinkedIn profiles", b: "—", p: "✓", t: "✓" },
  { f: "JD URL fetch", b: "—", p: "✓", t: "✓" },
  { f: "Custom templates", b: "—", p: "✓", t: "✓" },
  { f: "SSO + SCIM", b: "—", p: "—", t: "✓" },
  { f: "Org analytics", b: "—", p: "—", t: "✓" },
  { f: "Beta pricing for life", b: "✓", p: "—", t: "—" },
];

export default function PricingPage() {
  return (
    <SiteShell>
      {/* hero */}
      <section>
        <div className="mx-auto max-w-4xl px-6 pb-12 pt-24 text-center md:pt-32">
          <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: TINT }}>Pricing</p>
          <h1 className={`${HEAD} mt-5 text-balance text-5xl leading-[1] md:text-7xl`}>
            Free during beta.
            <br />
            <span
              className="italic bg-clip-text text-transparent"
              style={{ backgroundImage: `linear-gradient(120deg, ${TINT}, ${TINT_SOFT}, ${TINT})` }}
            >
              Forever-fair after.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-[#2a1a10]/70">
            Everything unlocked. Pricing kicks in at GA — beta users keep beta pricing for life.
          </p>
        </div>
      </section>

      {/* tiers */}
      <section>
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="grid gap-6 md:grid-cols-3">
            {TIERS.map((t) => (
              <div
                key={t.name}
                className={
                  t.highlight
                    ? "relative rounded-3xl border border-white/70 bg-white/55 p-8 backdrop-blur-2xl shadow-[0_50px_100px_-30px_rgba(90,56,37,0.4)]"
                    : "rounded-3xl border border-[#2a1a10]/10 bg-[#fbf6ea] p-8"
                }
              >
                {t.highlight && (
                  <div className="absolute -inset-2 -z-10 rounded-[28px] bg-gradient-to-br from-[#c89a6a]/40 to-[#5a3825]/30 blur-xl" />
                )}
                {t.highlight && (
                  <div
                    className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#f5ecdc]"
                    style={{ background: TINT }}
                  >
                    Recommended
                  </div>
                )}
                <div className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: TINT }}>
                  {t.name}
                </div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <div className={`${HEAD} text-5xl italic`} style={{ color: TINT }}>{t.price}</div>
                  <div className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/55">{t.cadence}</div>
                </div>
                <p className="mt-3 text-sm text-[#2a1a10]/70">{t.blurb}</p>
                <ul className="mt-6 space-y-2 text-sm">
                  {t.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <span
                        className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[11px] text-[#f5ecdc]"
                        style={{ background: TINT }}
                      >
                        ✓
                      </span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={t.ctaHref}
                  className={
                    t.highlight
                      ? "mt-7 block rounded-full px-6 py-3 text-center text-sm font-semibold text-[#f5ecdc] shadow-lg transition hover:translate-y-[-1px]"
                      : "mt-7 block rounded-full border border-[#2a1a10]/15 bg-white/70 px-6 py-3 text-center text-sm font-semibold transition hover:bg-white"
                  }
                  style={t.highlight ? { background: TINT, boxShadow: SHADOW_CTA } : undefined}
                >
                  {t.cta}
                </Link>
                <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/45">
                  {t.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* comparison */}
      <section className="border-t border-[#2a1a10]/10 mt-12">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: TINT }}>Compare</p>
          <h2 className={`${HEAD} mt-3 text-4xl italic md:text-5xl`}>Side by side.</h2>
          <div className="mt-10 overflow-hidden rounded-2xl border border-[#2a1a10]/10 bg-[#fbf6ea]">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#2a1a10]/10 bg-white/40">
                  <th className="p-4 text-left font-mono text-xs uppercase tracking-widest text-[#2a1a10]/55">Feature</th>
                  <th className="p-4 text-center font-mono text-xs uppercase tracking-widest" style={{ color: TINT }}>Beta</th>
                  <th className="p-4 text-center font-mono text-xs uppercase tracking-widest text-[#2a1a10]/55">Pro</th>
                  <th className="p-4 text-center font-mono text-xs uppercase tracking-widest text-[#2a1a10]/55">Teams</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((row) => (
                  <tr key={row.f} className="border-t border-[#2a1a10]/5">
                    <td className="p-4">{row.f}</td>
                    <td className="p-4 text-center font-mono text-xs">{row.b}</td>
                    <td className="p-4 text-center font-mono text-xs">{row.p}</td>
                    <td className="p-4 text-center font-mono text-xs">{row.t}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-[#2a1a10]/10">
        <div className="mx-auto max-w-3xl px-6 py-20">
          <h2 className={`${HEAD} text-center text-4xl italic md:text-5xl`}>Pricing questions, answered.</h2>
          <div className="mt-10 divide-y divide-[#2a1a10]/10 rounded-2xl border border-[#2a1a10]/10 bg-white/45 backdrop-blur">
            {faq.map((f, i) => (
              <details key={i} className="group p-6 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span className="grid size-7 shrink-0 place-items-center rounded-full text-[#f5ecdc] transition group-open:rotate-45" style={{ background: TINT }}>+</span>
                </summary>
                <p className="mt-3 text-sm text-[#2a1a10]/70">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section>
        <div className="mx-auto max-w-4xl px-6 py-24 text-center">
          <h2 className={`${HEAD} text-balance text-5xl italic leading-[1] md:text-6xl`}>
            Beta is open.{" "}
            <span className="not-italic bg-clip-text text-transparent" style={{ backgroundImage: `linear-gradient(120deg, ${TINT}, ${TINT_SOFT})` }}>
              Lock in your price.
            </span>
          </h2>
          <Link
            href="/login"
            className="mt-9 inline-block rounded-full px-8 py-4 text-sm font-semibold text-[#f5ecdc] transition hover:translate-y-[-1px]"
            style={{ background: TINT, boxShadow: SHADOW_FLOAT }}
          >
            Start free with Google →
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
