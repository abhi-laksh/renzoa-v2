// Static mock of the resume editor surface — used on the landing page to tease the real editor.
import { MONO } from "@/components/site/theme";

export function EditorPreview() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-2/60 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong/70" />
          <span className="size-2.5 rounded-full bg-border-strong/50" />
          <span className="ml-3 text-[13px] text-subtle">
            Senior Frontend — Stripe
          </span>
        </div>
        <div className="hidden items-center gap-1.5 md:flex">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-success-soft px-2 py-0.5 text-[12px] font-medium text-success">
            <span className="size-1.5 rounded-full bg-success" />
            Saved
          </span>
          <span className="rounded-md bg-primary-soft px-2 py-0.5 text-[12px] font-medium text-primary">
            ATS · 98%
          </span>
        </div>
      </div>

      <div className="grid md:grid-cols-2">
        {/* Editor (structured contenteditable mock) */}
        <div className="border-b border-border p-7 md:border-b-0 md:border-r md:p-9">
          <div className={`${MONO} text-[11px] text-subtle`}>Editor</div>
          <h3 className="mt-2 font-display text-3xl leading-tight">Alex Carter</h3>
          <p className="text-[15px] text-muted">Senior Frontend Engineer · Payments</p>

          <div className="mt-6 h-px bg-border" />

          <div className="mt-5">
            <div className={`${MONO} text-[11px] text-subtle`}>Experience</div>
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <div className="text-[15px] font-semibold">
                  Stripe <span className="font-normal text-muted">· Senior Frontend</span>
                </div>
                <div className="text-[12px] text-subtle tabular-nums">2022 — Now</div>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-[14.5px] leading-relaxed text-fg">
                {[
                  "Led TypeScript migration across a 60K-LOC checkout app, cutting payment errors 22%.",
                  "Owned the frontend design system used by 40+ engineers; reduced ticket churn 31%.",
                  "Authored ATS-grade documentation across 12 microservices.",
                ].map((b) => (
                  <li key={b} className="flex gap-2">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-zinc-900/40" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6">
            <div className={`${MONO} text-[11px] text-subtle`}>Skills</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {["TypeScript", "React", "Stripe", "Design Systems", "Edge SSR"].map((t) => (
                <span
                  key={t}
                  className="rounded-md bg-surface-2 px-2 py-0.5 text-[12.5px] text-fg"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* PDF preview mock */}
        <div className="bg-surface-2/40 p-7 md:p-9">
          <div className="flex items-center justify-between">
            <div className={`${MONO} text-[11px] text-subtle`}>Preview</div>
            <div className="text-[12px] text-subtle tabular-nums">1 / 1</div>
          </div>
          <div className="mx-auto mt-4 aspect-[8.5/11] max-w-[360px] rounded-sm border border-border bg-white p-6 shadow-soft">
            <div className="font-display text-xl leading-tight text-fg">Alex Carter</div>
            <div className="text-[10px] text-subtle">Senior Frontend Engineer · Payments</div>
            <div className="mt-2 h-px bg-border" />
            <div className="mt-2.5 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-primary">
              Experience
            </div>
            <div className="mt-1 text-[10px] font-semibold text-fg">
              Stripe <span className="font-normal text-subtle">· Senior Frontend</span>
            </div>
            <div className="text-[9.5px] text-subtle">2022 — Now</div>
            <div className="mt-1.5 space-y-1">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-1">
                  <span className="mt-1 size-0.5 shrink-0 rounded-full bg-zinc-900/60" />
                  <div className="flex-1 space-y-0.5">
                    <div className="h-[3px] w-full max-w-[200px] rounded-sm bg-zinc-900/70" />
                    <div className="h-[3px] w-3/4 rounded-sm bg-zinc-900/40" />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-primary">
              Skills
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <span key={i} className="h-[5px] w-9 rounded-sm bg-zinc-900/15" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
