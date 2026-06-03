import Link from "next/link";
import { AppShell } from "@/components/app/app-shell";
import { HEAD } from "@/components/site/theme";

export const dynamic = "force-dynamic";

const RESUMES = [
  { id: "1", title: "Senior Frontend — Stripe", role: "Frontend · Payments", updated: "now", ats: 98, match: 96 },
  { id: "2", title: "Vercel — DX Engineer", role: "Developer Experience", updated: "2d", ats: 96, match: 88 },
  { id: "3", title: "Linear — Platform", role: "Platform · Infra", updated: "5d", ats: 94, match: 82 },
  { id: "4", title: "Anthropic — UX Engineer", role: "AI · UX", updated: "2w", ats: 97, match: 79 },
];

export default function ResumesPage() {
  return (
    <AppShell active="Resumes">
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
        {/* header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className={`${HEAD} text-4xl leading-[1.05]`}>Your resumes</h1>
            <p className="mt-2 text-sm text-muted">
              One source of truth. Tailor any version in seconds.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-surface px-3.5 text-sm font-medium text-fg transition-colors duration-150 hover:border-border-strong cursor-pointer"
            >
              <IconLinkedIn className="size-3.5 text-fg/60" />
              Import LinkedIn
            </button>
            <button
              type="button"
              className="inline-flex h-9 items-center gap-2 rounded-md bg-zinc-900 px-3.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-zinc-800 cursor-pointer"
            >
              <IconPlus className="size-3.5" />
              New resume
            </button>
          </div>
        </div>

        {/* upload + new card row */}
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          <UploadCard />
          <JdCard />
        </div>

        {/* resume grid */}
        <div className="mt-10 flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-[16px] font-semibold tracking-tight">All resumes</h2>
          <div className="text-[13px] tabular-nums text-subtle">{RESUMES.length} total</div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RESUMES.map((r) => (
            <Link
              key={r.id}
              href={`/resumes/${r.id}/edit`}
              className="group relative flex flex-col rounded-xl border border-border bg-surface p-5 transition-all duration-150 hover:border-border-strong hover:shadow-soft cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div className="grid size-8 place-items-center rounded-md border border-border bg-surface-2 text-fg/70">
                  <IconDoc className="size-4" />
                </div>
                <span className="text-[12px] tabular-nums text-subtle">{r.updated}</span>
              </div>
              <h3 className="mt-5 text-[16px] font-semibold tracking-tight text-fg line-clamp-1">
                {r.title}
              </h3>
              <p className="mt-0.5 text-[13.5px] text-muted">{r.role}</p>
              <div className="mt-5 flex items-center gap-1.5">
                <Pill label="ATS" value={`${r.ats}%`} tone="success" />
                <Pill label="Match" value={`${r.match}%`} tone="primary" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

function Pill({ label, value, tone }: { label: string; value: string; tone: "success" | "primary" }) {
  const dot = tone === "success" ? "bg-success" : "bg-primary";
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-0.5 text-[12px] text-fg">
      <span className={`size-1.5 rounded-full ${dot}`} />
      <span className="text-subtle">{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </span>
  );
}

function UploadCard() {
  return (
    <button
      type="button"
      className="group flex items-center gap-4 rounded-xl border border-dashed border-border-strong bg-surface p-5 text-left transition-colors duration-150 hover:border-zinc-900 cursor-pointer"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-md border border-border bg-surface-2 text-fg/70">
        <IconUpload className="size-4" />
      </span>
      <span className="flex-1">
        <span className="block text-sm font-semibold text-fg">Upload existing PDF</span>
        <span className="mt-0.5 block text-[13.5px] text-muted">
          Drop a resume — we&apos;ll parse it into structured data.
        </span>
      </span>
      <IconArrow className="size-4 text-subtle transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-fg" />
    </button>
  );
}

function JdCard() {
  return (
    <button
      type="button"
      className="group flex items-center gap-4 rounded-xl border border-border bg-surface p-5 text-left transition-colors duration-150 hover:border-zinc-900 cursor-pointer"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-md bg-primary text-primary-fg">
        <IconWand className="size-4" />
      </span>
      <span className="flex-1">
        <span className="block text-sm font-semibold text-fg">Tailor from a JD</span>
        <span className="mt-0.5 block text-[13.5px] text-muted">
          Paste a job description. Get a JD-targeted resume in 12s.
        </span>
      </span>
      <IconArrow className="size-4 text-subtle transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-fg" />
    </button>
  );
}

function IconDoc({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </svg>
  );
}
function IconPlus({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className} aria-hidden>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
function IconArrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}
function IconUpload({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M12 16V4M6 10l6-6 6 6M4 20h16" />
    </svg>
  );
}
function IconWand({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17 11l-9 9-3-3 9-9zM17.5 6.5 19 5l-1.5-1.5" />
    </svg>
  );
}
function IconLinkedIn({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.5 2zM8 19H5V9h3zm-1.5-11.3a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4zM19 19h-3v-5.4c0-1.3-.4-2.1-1.6-2.1A1.7 1.7 0 0 0 12.7 13c0 .6.1 1 .1 1V19h-3V9h3v1.4A3.3 3.3 0 0 1 16 9c2.2 0 3 1.5 3 4z" />
    </svg>
  );
}
