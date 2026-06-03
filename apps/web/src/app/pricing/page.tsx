import Link from "next/link";
import { brand } from "@/components/landing/content";
import { faq } from "@/components/landing/extra";
import { SiteShell } from "@/components/site/site-shell";
import { HEAD, MONO } from "@/components/site/theme";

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
    cta: "Start free with Google",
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
      <section>
        <div className="mx-auto max-w-4xl px-6 pb-12 pt-20 text-center md:pt-28">
          <p className="text-[13px] font-medium text-subtle">Pricing</p>
          <h1 className={`${HEAD} mt-3 text-balance text-5xl leading-[1.02] md:text-[5.4rem]`}>
            Free during beta.
            <br />
            <em className="text-primary">Forever-fair after.</em>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base text-muted md:text-lg">
            Everything unlocked. Pricing kicks in at GA — beta users keep beta pricing for life.
          </p>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-6 py-10">
          <div className="grid gap-4 md:grid-cols-3">
            {TIERS.map((t) => (
              <div
                key={t.name}
                className={`relative rounded-2xl border border-border bg-surface p-7 ${
                  t.highlight ? "shadow-card ring-1 ring-fg/[0.04]" : ""
                }`}
              >
                {t.highlight && (
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-zinc-900 px-2.5 py-0.5 text-[12px] font-medium text-white">
                    Recommended
                  </div>
                )}
                <div className={`${MONO} text-[11px] text-subtle`}>{t.name}</div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <div className="font-display text-5xl text-fg">{t.price}</div>
                  <div className={`${MONO} text-[11px] text-subtle`}>{t.cadence}</div>
                </div>
                <p className="mt-3 text-sm text-muted">{t.blurb}</p>
                <ul className="mt-6 space-y-2 text-sm">
                  {t.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={t.ctaHref}
                  className={`mt-7 block rounded-md px-5 py-2.5 text-center text-sm font-medium transition-colors duration-150 cursor-pointer ${
                    t.highlight
                      ? "bg-zinc-900 text-white hover:bg-zinc-800"
                      : "border border-border bg-surface text-fg hover:border-border-strong"
                  }`}
                >
                  {t.cta}
                </Link>
                <p className={`${MONO} mt-3 text-center text-[11px] text-subtle`}>{t.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border mt-12">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <p className="text-[13px] font-medium text-subtle">Compare</p>
          <h2 className={`${HEAD} mt-3 text-4xl md:text-[2.8rem]`}>
            Side <em className="text-fg/60">by side.</em>
          </h2>
          <div className="mt-10 overflow-hidden rounded-xl border border-border bg-surface">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-2/60">
                  <th className={`${MONO} p-4 text-left text-[11px] text-subtle`}>Feature</th>
                  <th className={`${MONO} p-4 text-center text-[11px] text-primary`}>Beta</th>
                  <th className={`${MONO} p-4 text-center text-[11px] text-subtle`}>Pro</th>
                  <th className={`${MONO} p-4 text-center text-[11px] text-subtle`}>Teams</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((row) => (
                  <tr key={row.f} className="border-t border-border">
                    <td className="p-4 text-fg">{row.f}</td>
                    <td className={`${MONO} p-4 text-center text-[12px] text-fg`}>{row.b}</td>
                    <td className={`${MONO} p-4 text-center text-[12px] text-muted`}>{row.p}</td>
                    <td className={`${MONO} p-4 text-center text-[12px] text-muted`}>{row.t}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-surface-2/40">
        <div className="mx-auto max-w-3xl px-6 py-20">
          <h2 className={`${HEAD} text-center text-4xl md:text-[2.8rem]`}>
            Pricing questions, <em className="text-fg/60">answered.</em>
          </h2>
          <div className="mt-10 divide-y divide-border rounded-xl border border-border bg-surface">
            {faq.map((f, i) => (
              <details key={i} className="group p-6 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold">
                  {f.q}
                  <span className="grid size-6 shrink-0 place-items-center rounded-md border border-border text-muted transition-transform duration-150 group-open:rotate-45 group-open:border-primary group-open:text-primary">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-3xl px-6 py-24 text-center">
          <h2 className={`${HEAD} text-balance text-4xl md:text-6xl`}>
            Beta is open. <em className="text-primary">Lock in your price.</em>
          </h2>
          <Link
            href="/login"
            className="mt-9 inline-flex h-11 items-center gap-2 rounded-md bg-zinc-900 px-6 text-sm font-medium text-white transition-colors duration-150 hover:bg-zinc-800 cursor-pointer"
          >
            Start free with Google
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}

function Check({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}
